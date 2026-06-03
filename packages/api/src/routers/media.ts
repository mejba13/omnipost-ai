import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { getCreditBalance, mediaAssets, recordCreditChange } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";
import { generateImage } from "../ai";

/** Credit-metered media generation (FR-07/11). Writing is free; images cost credits. */
export const mediaRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.userId, ctx.userId))
      .orderBy(desc(mediaAssets.createdAt));
  }),

  generateImage: protectedProcedure
    .input(z.object({ prompt: z.string().min(1).max(1000), size: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const balance = await getCreditBalance(ctx.db, ctx.userId);
      if (balance < 1) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Insufficient credits — upgrade or top up your plan.",
        });
      }
      const { url, creditsUsed } = await generateImage(input);
      await recordCreditChange(ctx.db, {
        userId: ctx.userId,
        delta: -creditsUsed,
        reason: "image.generate",
      });
      const rows = await ctx.db
        .insert(mediaAssets)
        .values({ userId: ctx.userId, type: "image", url, meta: { prompt: input.prompt } })
        .returning({ id: mediaAssets.id });
      return { url, creditsUsed, assetId: rows[0]!.id };
    }),
});
