import { desc, eq } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { creditLedger, type CreditLedgerEntry } from "./schema/app";
import type * as schema from "./schema";

/**
 * Append-only credit ledger (PRD §12, CLAUDE.md). Balances are never mutated:
 * each change inserts a new row carrying the running balance after the change.
 * Credits meter expensive generation only (image/video/voice) — writing is free.
 */

export type Db = PostgresJsDatabase<typeof schema>;

export class InsufficientCreditsError extends Error {
  constructor(
    readonly balance: number,
    readonly delta: number,
  ) {
    super(`Insufficient credits: balance ${balance}, requested change ${delta}.`);
    this.name = "InsufficientCreditsError";
  }
}

export interface CreditChange {
  userId: string;
  /** Positive to grant (top-up, plan refill), negative to consume (generation). */
  delta: number;
  /** Audit reason, e.g. "image.generate", "plan.starter.refill". */
  reason: string;
}

/**
 * Record a credit change atomically. Locks the user's latest row (`FOR UPDATE`)
 * to serialize concurrent changes, then appends a new balance row. Throws
 * {@link InsufficientCreditsError} if the change would drive the balance negative.
 */
export async function recordCreditChange(
  db: Db,
  { userId, delta, reason }: CreditChange,
): Promise<CreditLedgerEntry> {
  return db.transaction(async (tx) => {
    const rows = await tx
      .select({ balance: creditLedger.balance })
      .from(creditLedger)
      .where(eq(creditLedger.userId, userId))
      .orderBy(desc(creditLedger.seq))
      .limit(1)
      .for("update");

    const previous = rows[0]?.balance ?? 0;
    const balance = previous + delta;
    if (balance < 0) throw new InsufficientCreditsError(previous, delta);

    const inserted = await tx
      .insert(creditLedger)
      .values({ userId, delta, reason, balance })
      .returning();

    const entry = inserted[0];
    if (!entry) throw new Error("Failed to record credit change.");
    return entry;
  });
}

/** Current balance for a user (latest ledger row, or 0 if none). */
export async function getCreditBalance(db: Db, userId: string): Promise<number> {
  const rows = await db
    .select({ balance: creditLedger.balance })
    .from(creditLedger)
    .where(eq(creditLedger.userId, userId))
    .orderBy(desc(creditLedger.seq))
    .limit(1);
  return rows[0]?.balance ?? 0;
}

/** Convenience guard used before consuming credits. */
export function canAfford(balance: number, cost: number): boolean {
  return balance - cost >= 0;
}
