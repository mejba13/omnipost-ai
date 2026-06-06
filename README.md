# OmniPost (`omnipost-ai`)

> **Write once. Publish everywhere.**
> The AI-native content automation platform for solopreneurs, creators, and small teams.

OmniPost turns one topic into a week of platform-optimized social posts — written,
scheduled, and published across X, LinkedIn, Instagram, and Threads (9+ planned) — and
exposes a first-class REST API + MCP server so AI agents can drive distribution.

The full product + technical spec (the internal PRD) is the source of truth; the **PRD §** references throughout this README point to it.

---
<img width="3456" height="1938" alt="CleanShot 2026-06-06 at 10  05 34@2x" src="https://github.com/user-attachments/assets/2ba00f55-5d62-4ae7-9f42-562dffec4205" />
<img width="3456" height="1924" alt="CleanShot 2026-06-06 at 10  00 15@2x" src="https://github.com/user-attachments/assets/dce86ebe-6097-4dbe-9383-152384b05e4d" />
<img width="3456" height="1934" alt="CleanShot 2026-06-06 at 10  01 01@2x" src="https://github.com/user-attachments/assets/e7a759a9-b3ec-4c0a-bc1e-93d792655e54" />



## Architecture

A [Turborepo](https://turbo.build) monorepo (PRD §10.1):

```
apps/
  web/         Marketing site (omnipost.io)         — Astro 5 (static, CWV-first)
  app/         Customer dashboard (my.omnipost.io)  — Next.js 15 App Router  :3000
  admin/       Admin dashboard (internal)           — Next.js 15 App Router  :3001
packages/
  ui/          Shared Shadcn/ui + Tailwind 4 design system (PRD §13)
  db/          Drizzle ORM schema + client (Postgres + pgvector)
  api/          Internal tRPC routers (dashboards only — never public)
  config/      Shared eslint, tsconfig, prettier, Tailwind token preset
services/
  ai/          Python/FastAPI AI microservices (writing, repurpose, image)  :8000
  publisher/   Durable publishing worker — "the moat" (provider-abstracted)
  public-api/  Versioned REST (/v2) + OpenAPI + MCP, omnipost-api-key auth   :8080
```

### Two API layers (kept strictly separate, PRD §10.3)

- **tRPC** (`packages/api`) — internal dashboards, end-to-end type safety. Never exposed publicly.
- **Public REST + MCP** (`services/public-api`) — external agents. Versioned `/v2`,
  `omnipost-api-key` header auth, **gated to paid plans**.

### Key decisions (PRD §21 — resolved)

| Open question         | Decision                                                              |
| --------------------- | --------------------------------------------------------------------- |
| Auth provider         | **Better Auth** (self-hosted in our Postgres)                         |
| Publishing layer (v1) | **Self-hosted Postiz** behind a provider interface (+ stub for tests) |
| Marketing framework   | **Astro**                                                             |
| Launch platforms      | **X, LinkedIn, Instagram, Threads**                                   |

---

## Prerequisites

- **Node** ≥ 20 (repo pinned to 22 via `.nvmrc`)
- **pnpm** ≥ 9 (`corepack enable`)
- **Docker** (local Postgres + Redis)
- **Python** ≥ 3.12 (for `services/ai`)

## Run the whole stack with Docker (recommended)

One command builds and starts everything — Postgres (pgvector), Redis, the AI
service, both dashboards, the marketing site, the public API, and the publisher
worker. Migrations + demo seed run automatically (one-shot `migrate` service).

```bash
docker compose up --build        # build images + start the stack
```

| URL | Surface |
| --- | --- |
| http://localhost:3000 | Customer dashboard (`apps/app`) |
| http://localhost:3001 | Admin dashboard (`apps/admin`) |
| http://localhost:3002 | Marketing site (`apps/web`) |
| http://localhost:8080/docs | Public API — Swagger UI (`/v2`) |
| http://localhost:8000/health | AI service |

Demo login (seeded): **admin@omnipost.io** / `OmniPostDemo!2026` (see all accounts
in the `migrate` service logs). Safe demo secrets are baked into `docker-compose.yml`;
override any (`TOKEN_ENCRYPTION_KEY`, `BETTER_AUTH_SECRET`, `OPENAI_API_KEY`,
`STRIPE_SECRET_KEY`, …) by exporting them or putting them in a root `.env` before `up`.

```bash
docker compose logs -f migrate   # see seeded demo credentials + API keys
docker compose down              # stop;  add -v to also wipe the database
docker compose up -d --build migrate   # re-run migrations + reseed
```

The Node services run from source via `tsx` (workspace TypeScript + pnpm deps
resolve natively); the Next apps ship as slim standalone images; the marketing
site is static behind nginx. See the multi-stage [`Dockerfile`](./Dockerfile).

## Local setup (without Docker)

```bash
corepack enable
pnpm install
cp .env.example .env          # fill in secrets — never commit .env
docker compose up -d postgres redis   # just the infra
pnpm db:migrate && pnpm db:seed
pnpm dev                       # all apps/services via Turbo
```

## Common commands (from repo root)

| Command          | What it does                         |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | Run all apps/services in dev (Turbo) |
| `pnpm build`     | Build everything                     |
| `pnpm lint`      | ESLint across the workspace          |
| `pnpm typecheck` | `tsc --noEmit` across the workspace  |
| `pnpm test`      | Run unit/integration tests           |
| `pnpm format`    | Prettier write                       |

Target a single package with a filter, e.g. `pnpm --filter @omnipost/app dev`.

### AI services (Python)

```bash
cd services/ai
pip install -e ".[dev]"
uvicorn app.main:app --reload   # http://localhost:8000/health
pytest
```

---

## Environment variables

All secrets are injected via env (PRD §17) — see [`.env.example`](./.env.example) for the full,
documented list (database, Better Auth + OAuth, token encryption, Redis, publishing provider,
per-platform OAuth, AI keys, Stripe, R2, Sentry/PostHog).

---

## Status

**MVP complete (Phases 0–5).** `pnpm install / lint / typecheck / test / build` all pass from a
clean checkout; the Python AI service passes `ruff` + `pytest`.

| Phase                        | Scope                                                                      | State |
| ---------------------------- | -------------------------------------------------------------------------- | ----- |
| 0 — Foundations              | Monorepo, design system, CI, Docker                                        | ✅    |
| 1 — Data & Auth              | Drizzle schema (§12), Better Auth, encrypted tokens, credit ledger         | ✅    |
| 2 — Internal API & Core Loop | tRPC routers, customer dashboard, AI service + pgvector RAG                | ✅    |
| 3 — Publishing & Scheduling  | Durable BullMQ worker, provider abstraction, retries/idempotency           | ✅    |
| 4 — Public API & Admin       | `/v2` REST + OpenAPI + key auth, admin dashboard, Stripe + metered credits | ✅    |
| 5 — Marketing Site           | Astro `apps/web` with brand system, motion, §15 pricing                    | ✅    |

P1+ (post-MVP, per PRD): MCP server, n8n/Make nodes, faceless video, AI Coach, analytics,
team seats, Flutter.

---

_Authored by **Engr. Mejba Ahmed** — Software Engineer, AI Developer & Cloud DevOps Engineer. [mejba.me](https://mejba.me)_
