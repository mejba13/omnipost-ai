# syntax=docker/dockerfile:1
# Consolidated multi-stage build for the OmniPost monorepo.
# Build context is the repo root. Each service selects a `target` in compose.
#
#   base        full pnpm install (shared layer for everything below)
#   app/admin   Next.js 15 standalone (slim runtime)
#   web         Astro static, served by nginx
#   public-api  Hono REST API, run via tsx (workspace TS + pnpm deps resolve natively)
#   publisher   BullMQ worker, run via tsx
#   migrate     one-shot: drizzle-kit migrate + demo seed

# ---------------------------------------------------------------------------
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat && corepack enable
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile

# ---------------------------------------------------------------------------
# Customer dashboard (Next.js standalone)
FROM base AS app-build
RUN pnpm --filter @omnipost/app build

FROM node:22-alpine AS app
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=app-build /repo/apps/app/.next/standalone ./
COPY --from=app-build /repo/apps/app/.next/static ./apps/app/.next/static
EXPOSE 3000
CMD ["node", "apps/app/server.js"]

# ---------------------------------------------------------------------------
# Admin dashboard (Next.js standalone)
FROM base AS admin-build
RUN pnpm --filter @omnipost/admin build

FROM node:22-alpine AS admin
WORKDIR /app
ENV NODE_ENV=production PORT=3001 HOSTNAME=0.0.0.0
COPY --from=admin-build /repo/apps/admin/.next/standalone ./
COPY --from=admin-build /repo/apps/admin/.next/static ./apps/admin/.next/static
EXPOSE 3001
CMD ["node", "apps/admin/server.js"]

# ---------------------------------------------------------------------------
# Marketing site (Astro static → nginx)
FROM base AS web-build
# Auth CTAs target the dashboard origin; Astro inlines PUBLIC_* at build time.
# Defaults to production in src/consts.ts; override per-env via this build arg.
ARG PUBLIC_APP_URL
ENV PUBLIC_APP_URL=$PUBLIC_APP_URL
RUN pnpm --filter @omnipost/web build

FROM nginx:1.27-alpine AS web
COPY --from=web-build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 80

# ---------------------------------------------------------------------------
# Public REST API — run from source via tsx (resolves workspace TS + pnpm deps)
FROM base AS public-api
ENV NODE_ENV=production
EXPOSE 8080
CMD ["pnpm", "--filter", "@omnipost/public-api", "exec", "tsx", "src/server.ts"]

# ---------------------------------------------------------------------------
# Publishing worker
FROM base AS publisher
ENV NODE_ENV=production
CMD ["pnpm", "--filter", "@omnipost/publisher", "exec", "tsx", "src/worker.ts"]

# ---------------------------------------------------------------------------
# One-shot migrate + seed
FROM base AS migrate
CMD ["sh", "-c", "pnpm --filter @omnipost/db db:migrate && pnpm --filter @omnipost/db db:seed"]
