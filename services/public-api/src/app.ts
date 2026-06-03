import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { swaggerUI } from "@hono/swagger-ui";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { getDb, posts, postTargets, socialAccounts, type Database } from "@omnipost/db";
import { validatePlatformContent } from "@omnipost/api/validation";
import { computeNextFreeSlot, enqueuePublish } from "@omnipost/publisher";
import { makeApiKeyAuth, type Vars } from "./auth";

export type EnqueueFn = (postId: string, runAt?: Date) => Promise<void>;
export interface AppDeps {
  db?: Database;
  enqueue?: EnqueueFn;
}

const ErrorSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

const AccountSchema = z.object({
  id: z.string(),
  platform: z.string(),
  externalId: z.string(),
  pageId: z.string().nullable(),
  displayName: z.string().nullable(),
  status: z.string(),
});

const CreatePostSchema = z.object({
  post: z.object({
    accountId: z.string().uuid(),
    content: z.object({
      text: z.string().default(""),
      mediaUrls: z.array(z.string().url()).default([]),
    }),
  }),
  scheduledTime: z.string().datetime().optional(),
  useNextFreeSlot: z.boolean().optional(),
});

const PostStatusSchema = z.object({
  id: z.string(),
  status: z.string(),
  scheduledTime: z.string().nullable(),
  publishedUrl: z.string().nullable(),
  targets: z.array(
    z.object({ platform: z.string(), status: z.string(), publishedUrl: z.string().nullable() }),
  ),
});

/**
 * Public REST API (PRD §11). Versioned `/v2`, `omnipost-api-key` auth, gated to
 * paid plans. The ONLY external surface — internal tRPC is never exposed here.
 */
export function createApp(deps: AppDeps = {}) {
  const db = deps.db ?? getDb();
  const enqueue = deps.enqueue ?? enqueuePublish;
  const app = new OpenAPIHono<Vars>();

  app.get("/health", (c) => c.json({ ok: true, service: "omnipost-public-api", version: "v2" }));

  // OpenAPI document + Swagger UI (public).
  app.doc("/openapi.json", {
    openapi: "3.0.0",
    info: { title: "OmniPost API", version: "v2" },
  });
  app.get("/docs", swaggerUI({ url: "/openapi.json" }));

  // Everything under /v2 requires a valid key + active paid plan.
  app.use("/v2/*", makeApiKeyAuth(db));

  // GET /v2/users/me/accounts
  app.openapi(
    createRoute({
      method: "get",
      path: "/v2/users/me/accounts",
      summary: "List connected accounts",
      responses: {
        200: {
          content: { "application/json": { schema: z.array(AccountSchema) } },
          description: "Accounts",
        },
        401: {
          content: { "application/json": { schema: ErrorSchema } },
          description: "Unauthorized",
        },
      },
    }),
    async (c) => {
      const rows = await db
        .select({
          id: socialAccounts.id,
          platform: socialAccounts.platform,
          externalId: socialAccounts.externalId,
          pageId: socialAccounts.pageId,
          displayName: socialAccounts.displayName,
          status: socialAccounts.status,
        })
        .from(socialAccounts)
        .where(eq(socialAccounts.userId, c.get("userId")));
      return c.json(rows, 200);
    },
  );

  // POST /v2/posts — publish now / schedule / next-free-slot
  app.openapi(
    createRoute({
      method: "post",
      path: "/v2/posts",
      summary: "Create + publish or schedule a post",
      request: { body: { content: { "application/json": { schema: CreatePostSchema } } } },
      responses: {
        201: {
          content: { "application/json": { schema: PostStatusSchema } },
          description: "Created",
        },
        400: { content: { "application/json": { schema: ErrorSchema } }, description: "Invalid" },
      },
    }),
    async (c) => {
      const userId = c.get("userId");
      const body = c.req.valid("json");

      const [account] = await db
        .select()
        .from(socialAccounts)
        .where(and(eq(socialAccounts.id, body.post.accountId), eq(socialAccounts.userId, userId)))
        .limit(1);
      if (!account) {
        return c.json({ error: { code: "not_found", message: "Account not found." } }, 400);
      }

      const platform = account.platform;
      const content = { text: body.post.content.text, mediaUrls: body.post.content.mediaUrls };
      const validation = validatePlatformContent(platform, content);
      if (!validation.valid) {
        return c.json(
          {
            error: {
              code: "validation_failed",
              message: validation.issues.map((i) => i.message).join("; "),
            },
          },
          400,
        );
      }

      let scheduledTime: Date;
      if (body.useNextFreeSlot) {
        const busy = await db
          .select({ t: posts.scheduledTime })
          .from(posts)
          .where(and(eq(posts.userId, userId), isNotNull(posts.scheduledTime)));
        scheduledTime = computeNextFreeSlot(busy.map((b) => b.t!).filter(Boolean));
      } else {
        scheduledTime = body.scheduledTime ? new Date(body.scheduledTime) : new Date();
      }

      const [post] = await db
        .insert(posts)
        .values({
          userId,
          contentJson: { perPlatform: { [platform]: content } },
          status: "scheduled",
          scheduledTime,
        })
        .returning();
      await db.insert(postTargets).values({
        postId: post!.id,
        accountId: account.id,
        platform,
        targetType: platform,
      });
      await enqueue(post!.id, scheduledTime);

      return c.json(
        {
          id: post!.id,
          status: "scheduled",
          scheduledTime: scheduledTime.toISOString(),
          publishedUrl: null,
          targets: [{ platform, status: "pending", publishedUrl: null }],
        },
        201,
      );
    },
  );

  // GET /v2/posts/:id — status
  app.openapi(
    createRoute({
      method: "get",
      path: "/v2/posts/{id}",
      summary: "Fetch post status",
      request: { params: z.object({ id: z.string().uuid() }) },
      responses: {
        200: {
          content: { "application/json": { schema: PostStatusSchema } },
          description: "Status",
        },
        404: { content: { "application/json": { schema: ErrorSchema } }, description: "Not found" },
      },
    }),
    async (c) => {
      const { id } = c.req.valid("param");
      const [post] = await db
        .select()
        .from(posts)
        .where(and(eq(posts.id, id), eq(posts.userId, c.get("userId"))))
        .limit(1);
      if (!post) return c.json({ error: { code: "not_found", message: "Post not found." } }, 404);
      const targets = await db.select().from(postTargets).where(eq(postTargets.postId, id));
      return c.json(
        {
          id: post.id,
          status: post.status,
          scheduledTime: post.scheduledTime?.toISOString() ?? null,
          publishedUrl: post.publishedUrl,
          targets: targets.map((t) => ({
            platform: t.platform,
            status: t.status,
            publishedUrl: t.publishedUrl,
          })),
        },
        200,
      );
    },
  );

  // GET /v2/calendar/slots — next free slots
  app.openapi(
    createRoute({
      method: "get",
      path: "/v2/calendar/slots",
      summary: "Query next free scheduling slots",
      request: { query: z.object({ count: z.coerce.number().min(1).max(30).default(7) }) },
      responses: {
        200: {
          content: { "application/json": { schema: z.object({ slots: z.array(z.string()) }) } },
          description: "Slots",
        },
      },
    }),
    async (c) => {
      const { count } = c.req.valid("query");
      const busyRows = await db
        .select({ t: posts.scheduledTime })
        .from(posts)
        .where(and(eq(posts.userId, c.get("userId")), isNotNull(posts.scheduledTime)))
        .orderBy(desc(posts.scheduledTime));
      const busy = busyRows.map((b) => b.t!).filter(Boolean);
      const slots: string[] = [];
      for (let i = 0; i < count; i++) {
        const next = computeNextFreeSlot(busy);
        slots.push(next.toISOString());
        busy.push(next);
      }
      return c.json({ slots }, 200);
    },
  );

  // POST /v2/media — presigned upload (R2 wiring deferred; public URLs preferred).
  app.openapi(
    createRoute({
      method: "post",
      path: "/v2/media",
      summary: "Presigned media upload (not yet implemented)",
      responses: {
        501: {
          content: { "application/json": { schema: ErrorSchema } },
          description: "Not implemented",
        },
      },
    }),
    (c) =>
      c.json(
        {
          error: {
            code: "not_implemented",
            message: "Use public mediaUrls; R2 upload lands later.",
          },
        },
        501,
      ),
  );

  return app;
}
