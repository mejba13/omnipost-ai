import { z } from "zod";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { planEnum, subscriptions, user } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";
import { createCheckoutSession } from "../billing";

/** Stripe subscription management (FR-11). */
export const billingRouter = router({
  subscription: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, ctx.userId))
      .limit(1);
    return rows[0] ?? null;
  }),

  /** Create a Stripe Checkout session for a plan; returns the redirect URL. */
  checkout: protectedProcedure
    .input(
      z.object({
        plan: z.enum(planEnum.enumValues),
        successUrl: z.string().url(),
        cancelUrl: z.string().url(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const rows = await ctx.db.select().from(user).where(eq(user.id, ctx.userId)).limit(1);
      const u = rows[0];
      if (!u) throw new TRPCError({ code: "NOT_FOUND" });
      try {
        const url = await createCheckoutSession({
          userId: ctx.userId,
          email: u.email,
          plan: input.plan,
          successUrl: input.successUrl,
          cancelUrl: input.cancelUrl,
        });
        return { url };
      } catch (err) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: err instanceof Error ? err.message : "Billing is not configured.",
        });
      }
    }),
});
