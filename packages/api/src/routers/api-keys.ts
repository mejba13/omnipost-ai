import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { apiKeys } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";
import { generateApiKey } from "../keys";

/** Public REST API key management (FR-12). Keys are stored hashed only. */
export const apiKeysRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        prefix: apiKeys.prefix,
        lastUsedAt: apiKeys.lastUsedAt,
        createdAt: apiKeys.createdAt,
      })
      .from(apiKeys)
      .where(eq(apiKeys.userId, ctx.userId))
      .orderBy(desc(apiKeys.createdAt));
  }),

  /** Returns the plaintext key exactly once. */
  create: protectedProcedure
    .input(z.object({ name: z.string().min(1).max(80) }))
    .mutation(async ({ ctx, input }) => {
      const { key, prefix, hashedKey } = generateApiKey();
      const rows = await ctx.db
        .insert(apiKeys)
        .values({ userId: ctx.userId, name: input.name, prefix, hashedKey })
        .returning({ id: apiKeys.id });
      return { id: rows[0]!.id, name: input.name, prefix, key };
    }),

  revoke: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(apiKeys)
        .where(and(eq(apiKeys.id, input.id), eq(apiKeys.userId, ctx.userId)));
      return { ok: true };
    }),
});
