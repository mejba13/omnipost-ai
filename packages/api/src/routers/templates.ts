import { z } from "zod";
import { eq } from "drizzle-orm";
import { templates } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";

/** Template library (FR-04). Public, not user-owned. */
export const templatesRouter = router({
  list: protectedProcedure
    .input(z.object({ category: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db.select().from(templates);
      return input?.category ? rows.filter((t) => t.category === input.category) : rows;
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db.select().from(templates).where(eq(templates.id, input.id)).limit(1);
      return rows[0] ?? null;
    }),
});
