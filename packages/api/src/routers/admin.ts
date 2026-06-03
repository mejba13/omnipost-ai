import { z } from "zod";
import { count, desc, eq } from "drizzle-orm";
import {
  auditLogs,
  featureFlags,
  posts,
  postTargets,
  recordCreditChange,
  subscriptions,
  templates,
  user,
  USER_ROLES,
  type Database,
} from "@omnipost/db";
import { router, adminProcedure } from "../trpc";

async function audit(
  db: Database,
  actorId: string,
  action: string,
  target?: { type?: string; id?: string; meta?: unknown },
): Promise<void> {
  await db.insert(auditLogs).values({
    actorId,
    action,
    targetType: target?.type,
    targetId: target?.id,
    meta: target?.meta ?? null,
  });
}

/** Admin control plane (PRD §14, FR-13). All procedures are admin-gated. */
export const adminRouter = router({
  /** Overview KPIs. */
  overview: adminProcedure.query(async ({ ctx }) => {
    const one = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
    const [users, allPosts, published, failed, activeSubs] = await Promise.all([
      one(ctx.db.select({ n: count() }).from(user)),
      one(ctx.db.select({ n: count() }).from(posts)),
      one(
        ctx.db.select({ n: count() }).from(postTargets).where(eq(postTargets.status, "published")),
      ),
      one(ctx.db.select({ n: count() }).from(postTargets).where(eq(postTargets.status, "failed"))),
      one(
        ctx.db.select({ n: count() }).from(subscriptions).where(eq(subscriptions.status, "active")),
      ),
    ]);
    return { users, posts: allPosts, published, failed, activeSubscriptions: activeSubs };
  }),

  /** Publish health: success/fail counts per platform (FR-13). */
  publishHealth: adminProcedure.query(async ({ ctx }) => {
    return ctx.db
      .select({ platform: postTargets.platform, status: postTargets.status, n: count() })
      .from(postTargets)
      .groupBy(postTargets.platform, postTargets.status);
  }),

  users: router({
    list: adminProcedure
      .input(z.object({ limit: z.number().min(1).max(200).default(100) }).optional())
      .query(async ({ ctx, input }) => {
        return ctx.db
          .select({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            planId: user.planId,
            createdAt: user.createdAt,
          })
          .from(user)
          .orderBy(desc(user.createdAt))
          .limit(input?.limit ?? 100);
      }),

    setRole: adminProcedure
      .input(z.object({ userId: z.string(), role: z.enum(USER_ROLES) }))
      .mutation(async ({ ctx, input }) => {
        await ctx.db.update(user).set({ role: input.role }).where(eq(user.id, input.userId));
        await audit(ctx.db, ctx.userId, "user.setRole", {
          type: "user",
          id: input.userId,
          meta: { role: input.role },
        });
        return { ok: true };
      }),

    adjustCredits: adminProcedure
      .input(z.object({ userId: z.string(), delta: z.number().int(), reason: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        const entry = await recordCreditChange(ctx.db, input);
        await audit(ctx.db, ctx.userId, "user.adjustCredits", {
          type: "user",
          id: input.userId,
          meta: { delta: input.delta, reason: input.reason },
        });
        return entry;
      }),
  }),

  /** Templates CMS (FR-13). */
  templates: router({
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          category: z.string().min(1),
          vertical: z.string().optional(),
          structureJson: z.record(z.string(), z.unknown()).default({}),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const rows = await ctx.db.insert(templates).values(input).returning();
        return rows[0]!;
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.string().uuid(),
          name: z.string().min(1).optional(),
          category: z.string().min(1).optional(),
          vertical: z.string().nullable().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...rest } = input;
        const rows = await ctx.db
          .update(templates)
          .set(rest)
          .where(eq(templates.id, id))
          .returning();
        return rows[0]!;
      }),

    remove: adminProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        await ctx.db.delete(templates).where(eq(templates.id, input.id));
        return { ok: true };
      }),
  }),

  /** Feature flags. */
  featureFlags: router({
    list: adminProcedure.query(async ({ ctx }) => ctx.db.select().from(featureFlags)),
    set: adminProcedure
      .input(
        z.object({
          key: z.string().min(1),
          enabled: z.boolean(),
          description: z.string().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const rows = await ctx.db
          .insert(featureFlags)
          .values({ key: input.key, enabled: input.enabled, description: input.description })
          .onConflictDoUpdate({
            target: featureFlags.key,
            set: { enabled: input.enabled, description: input.description, updatedAt: new Date() },
          })
          .returning();
        return rows[0]!;
      }),
  }),

  /** Audited support tooling. */
  audit: adminProcedure
    .input(z.object({ limit: z.number().min(1).max(200).default(100) }).optional())
    .query(async ({ ctx, input }) => {
      return ctx.db
        .select()
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(input?.limit ?? 100);
    }),

  impersonate: adminProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Real session minting is out of scope; the action is always audited.
      await audit(ctx.db, ctx.userId, "user.impersonate", { type: "user", id: input.userId });
      return { ok: true, auditedBy: ctx.userId };
    }),
});
