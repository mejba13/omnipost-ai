import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as schema from "./schema";
import {
  canAfford,
  getCreditBalance,
  InsufficientCreditsError,
  recordCreditChange,
  type Db,
} from "./credits";

const migrationsFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "drizzle");

let client: PGlite;
let db: Db;
const USER = "user_credits_test";

beforeAll(async () => {
  client = new PGlite();
  const pglite: PgliteDatabase<typeof schema> = drizzle(client, { schema, casing: "snake_case" });
  await migrate(pglite, { migrationsFolder });
  // Seed a user row to satisfy the credit_ledger.user_id FK.
  await pglite.insert(schema.user).values({ id: USER, name: "Test", email: "credits@test.io" });
  // Both drivers share the identical query-builder API at runtime.
  db = pglite as unknown as Db;
});

afterAll(async () => {
  await client.close();
});

describe("credit ledger (append-only, FR-11)", () => {
  it("starts at a zero balance", async () => {
    expect(await getCreditBalance(db, USER)).toBe(0);
  });

  it("accumulates the running balance across grants and consumption", async () => {
    await recordCreditChange(db, { userId: USER, delta: 1250, reason: "plan.starter.refill" });
    await recordCreditChange(db, { userId: USER, delta: -1, reason: "image.generate" });
    const entry = await recordCreditChange(db, {
      userId: USER,
      delta: -49,
      reason: "video.generate",
    });
    expect(entry.balance).toBe(1200);
    expect(await getCreditBalance(db, USER)).toBe(1200);
  });

  it("is append-only: each change is a new row, balances never mutated", async () => {
    const rows = await db
      .select()
      .from(schema.creditLedger)
      .where(eq(schema.creditLedger.userId, USER));
    expect(rows.length).toBe(3);
    expect(rows.map((r) => r.delta).sort((a, b) => a - b)).toEqual([-49, -1, 1250]);
  });

  it("rejects a change that would overdraw the balance", async () => {
    await expect(
      recordCreditChange(db, { userId: USER, delta: -99_999, reason: "image.generate" }),
    ).rejects.toBeInstanceOf(InsufficientCreditsError);
    // Balance unchanged after the rejected change.
    expect(await getCreditBalance(db, USER)).toBe(1200);
  });

  it("canAfford reflects the available balance", () => {
    expect(canAfford(1200, 50)).toBe(true);
    expect(canAfford(1200, 5000)).toBe(false);
  });
});
