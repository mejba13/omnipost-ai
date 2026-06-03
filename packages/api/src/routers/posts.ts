import { z } from "zod";
import { and, desc, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  posts,
  postTargets,
  socialAccounts,
  platformEnum,
  type Database,
  type Platform,
} from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";
import { postContentSchema } from "../content";
import { platformContentSchema, validatePlatformContent } from "../validation";

async function ownedPost(ctx: { db: Database; userId: string }, id: string) {
  const rows = await ctx.db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, ctx.userId)))
    .limit(1);
  const post = rows[0];
  if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found." });
  return post;
}

export const postsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db
      .select()
      .from(posts)
      .where(eq(posts.userId, ctx.userId))
      .orderBy(desc(posts.updatedAt));
  }),

  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const post = await ownedPost(ctx, input.id);
      const targets = await ctx.db
        .select()
        .from(postTargets)
        .where(eq(postTargets.postId, post.id));
      return { post, targets };
    }),

  create: protectedProcedure
    .input(z.object({ content: postContentSchema }))
    .mutation(async ({ ctx, input }) => {
      const rows = await ctx.db
        .insert(posts)
        .values({ userId: ctx.userId, contentJson: input.content })
        .returning();
      return rows[0]!;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        content: postContentSchema.optional(),
        scheduledTime: z.date().nullable().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await ownedPost(ctx, input.id);
      const rows = await ctx.db
        .update(posts)
        .set({
          ...(input.content ? { contentJson: input.content } : {}),
          ...(input.scheduledTime !== undefined ? { scheduledTime: input.scheduledTime } : {}),
          updatedAt: new Date(),
        })
        .where(eq(posts.id, input.id))
        .returning();
      return rows[0]!;
    }),

  /** Live, synchronous per-platform format validation for the editor (FR-05). */
  validate: protectedProcedure
    .input(z.object({ platform: z.enum(platformEnum.enumValues), content: platformContentSchema }))
    .query(({ input }) => validatePlatformContent(input.platform, input.content)),

  /**
   * Schedule a post to the given connected accounts (FR-08/09). Validates each
   * target's content against platform rules first; creates post_targets and
   * flips the post to `scheduled`. The publisher worker (Phase 3) executes it.
   */
  schedule: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        scheduledTime: z.date(),
        accountIds: z.array(z.string().uuid()).min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const post = await ownedPost(ctx, input.id);
      const content = postContentSchema.parse(post.contentJson);

      const accounts = await ctx.db
        .select()
        .from(socialAccounts)
        .where(
          and(eq(socialAccounts.userId, ctx.userId), inArray(socialAccounts.id, input.accountIds)),
        );
      if (accounts.length !== input.accountIds.length) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown or unowned account." });
      }

      const invalid: { platform: Platform; issues: string[] }[] = [];
      for (const account of accounts) {
        const platform = account.platform;
        const c = content.perPlatform[platform] ?? { text: "", mediaUrls: [] };
        const result = validatePlatformContent(platform, c);
        if (!result.valid) invalid.push({ platform, issues: result.issues.map((i) => i.message) });
      }
      if (invalid.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Validation failed: ${invalid.map((v) => `${v.platform}: ${v.issues.join(", ")}`).join("; ")}`,
        });
      }

      return ctx.db.transaction(async (tx) => {
        // Re-create targets idempotently.
        await tx.delete(postTargets).where(eq(postTargets.postId, post.id));
        await tx.insert(postTargets).values(
          accounts.map((a) => ({
            postId: post.id,
            accountId: a.id,
            platform: a.platform,
            targetType: a.platform,
          })),
        );
        const rows = await tx
          .update(posts)
          .set({ status: "scheduled", scheduledTime: input.scheduledTime, updatedAt: new Date() })
          .where(eq(posts.id, post.id))
          .returning();
        return rows[0]!;
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ownedPost(ctx, input.id);
      await ctx.db.delete(posts).where(eq(posts.id, input.id));
      return { ok: true };
    }),
});
