import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { sources, sourceTypeEnum } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";

/** Repurpose inputs (FR-06): URL / text / PDF / transcript. */
export const sourcesRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db
      .select()
      .from(sources)
      .where(eq(sources.userId, ctx.userId))
      .orderBy(desc(sources.createdAt));
  }),

  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db
        .select()
        .from(sources)
        .where(and(eq(sources.id, input.id), eq(sources.userId, ctx.userId)))
        .limit(1);
      return rows[0] ?? null;
    }),

  create: protectedProcedure
    .input(
      z.object({
        type: z.enum(sourceTypeEnum.enumValues),
        rawRef: z.string().min(1),
        extractedText: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const rows = await ctx.db
        .insert(sources)
        .values({ userId: ctx.userId, ...input })
        .returning();
      return rows[0]!;
    }),
});
