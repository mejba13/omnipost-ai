import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { creditLedger, getCreditBalance, recordCreditChange } from "@omnipost/db";
import { router, protectedProcedure, adminProcedure } from "../trpc";

/** Credit balance + ledger (FR-11). Append-only; never mutate balances. */
export const creditsRouter = router({
  balance: protectedProcedure.query(async ({ ctx }) => {
    return { balance: await getCreditBalance(ctx.db, ctx.userId) };
  }),

  ledger: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(100).default(50) }).optional())
    .query(async ({ ctx, input }) => {
      return ctx.db
        .select()
        .from(creditLedger)
        .where(eq(creditLedger.userId, ctx.userId))
        .orderBy(desc(creditLedger.seq))
        .limit(input?.limit ?? 50);
    }),

  /** Admin grant/adjust (FR-13). */
  grant: adminProcedure
    .input(z.object({ userId: z.string(), delta: z.number().int(), reason: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      return recordCreditChange(ctx.db, input);
    }),
});
