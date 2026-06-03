import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { socialAccounts, encryptTokens, platformEnum } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";

/** Connected social accounts (FR-02). Tokens are encrypted at rest. */
export const accountsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        id: socialAccounts.id,
        platform: socialAccounts.platform,
        externalId: socialAccounts.externalId,
        pageId: socialAccounts.pageId,
        displayName: socialAccounts.displayName,
        status: socialAccounts.status,
        createdAt: socialAccounts.createdAt,
      })
      .from(socialAccounts)
      .where(eq(socialAccounts.userId, ctx.userId));
    return rows;
  }),

  /**
   * Store a connected account with encrypted tokens. Until live per-platform
   * OAuth lands (Phase 3), this is how accounts are connected (e.g. from the
   * OAuth callback handler, which exchanges the code for these tokens).
   */
  connect: protectedProcedure
    .input(
      z.object({
        platform: z.enum(platformEnum.enumValues),
        externalId: z.string().min(1),
        pageId: z.string().optional(),
        displayName: z.string().optional(),
        accessToken: z.string().min(1),
        refreshToken: z.string().optional(),
        expiresAt: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const encryptedTokens = encryptTokens({
        accessToken: input.accessToken,
        refreshToken: input.refreshToken,
        expiresAt: input.expiresAt,
      });
      const rows = await ctx.db
        .insert(socialAccounts)
        .values({
          userId: ctx.userId,
          platform: input.platform,
          externalId: input.externalId,
          pageId: input.pageId,
          displayName: input.displayName,
          encryptedTokens,
        })
        .onConflictDoUpdate({
          target: [socialAccounts.userId, socialAccounts.platform, socialAccounts.externalId],
          set: { encryptedTokens, status: "active", updatedAt: new Date() },
        })
        .returning({ id: socialAccounts.id, platform: socialAccounts.platform });
      return rows[0]!;
    }),

  disconnect: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(socialAccounts)
        .where(and(eq(socialAccounts.id, input.id), eq(socialAccounts.userId, ctx.userId)));
      return { ok: true };
    }),
});
