import { z } from "zod";
import { eq } from "drizzle-orm";
import { user } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";

export const usersRouter = router({
  /** Current user's profile (FR-01). */
  me: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db.select().from(user).where(eq(user.id, ctx.userId)).limit(1);
    return rows[0] ?? null;
  }),

  updateProfile: protectedProcedure
    .input(z.object({ name: z.string().min(1).max(120) }))
    .mutation(async ({ ctx, input }) => {
      const rows = await ctx.db
        .update(user)
        .set({ name: input.name, updatedAt: new Date() })
        .where(eq(user.id, ctx.userId))
        .returning();
      return rows[0]!;
    }),
});
