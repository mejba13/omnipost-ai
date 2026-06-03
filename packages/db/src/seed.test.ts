import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { count, desc, eq } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { verifyPassword } from "@better-auth/utils/password";
import * as schema from "./schema";
import { decryptTokens, generateEncryptionKey, loadEncryptionKey } from "./crypto";
import { buildCreditLedger, DEMO_PASSWORD, seedDatabase, type SeedSummary } from "./seed";
import type { Database } from "./client";

const migrationsFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "drizzle");
const KEY = loadEncryptionKey(generateEncryptionKey());
const NOW = new Date("2026-06-02T12:00:00Z").getTime();

let client: PGlite;
let db: Database;
let summary: SeedSummary;

async function tableCount(table: PgTable): Promise<number> {
  const [row] = await db.select({ n: count() }).from(table);
  return row?.n ?? 0;
}

beforeAll(async () => {
  client = new PGlite();
  const pg = drizzle(client, { schema, casing: "snake_case" });
  await migrate(pg, { migrationsFolder });
  db = pg as unknown as Database;
  summary = await seedDatabase(db, { encryptionKey: KEY, nowMs: NOW });
});

afterAll(async () => {
  await client.close();
});

describe("comprehensive demo seed", () => {
  it("creates the full demo dataset", () => {
    expect(summary.users).toBe(5);
    expect(summary.accounts).toBe(12);
    expect(summary.templates).toBe(14);
    expect(summary.subscriptions).toBe(5);
    expect(summary.posts.total).toBeGreaterThanOrEqual(45);
    expect(summary.posts.published).toBeGreaterThan(0);
    expect(summary.posts.scheduled).toBeGreaterThan(0);
    expect(summary.posts.draft).toBeGreaterThan(0);
    expect(summary.posts.failed).toBeGreaterThan(0);
    expect(summary.apiKeys).toHaveLength(3);
  });

  it("persists rows that match the summary", async () => {
    expect(await tableCount(schema.user)).toBe(5);
    expect(await tableCount(schema.socialAccounts)).toBe(12);
    expect(await tableCount(schema.posts)).toBe(summary.posts.total);
  });

  it("spreads posts across past and future (calendar + analytics)", async () => {
    const rows = await db
      .select({ status: schema.posts.status, scheduledTime: schema.posts.scheduledTime })
      .from(schema.posts);
    const scheduledFuture = rows.filter(
      (r) => r.status === "scheduled" && r.scheduledTime && r.scheduledTime.getTime() > NOW,
    );
    const publishedPast = rows.filter(
      (r) => r.status === "published" && r.scheduledTime && r.scheduledTime.getTime() < NOW,
    );
    expect(scheduledFuture.length).toBeGreaterThan(0);
    expect(publishedPast.length).toBeGreaterThan(0);
  });

  it("covers all billing states", async () => {
    const subs = await db
      .select({ status: schema.subscriptions.status })
      .from(schema.subscriptions);
    const states = new Set(subs.map((s) => s.status));
    expect(states.has("active")).toBe(true);
    expect(states.has("trialing")).toBe(true);
    expect(states.has("past_due")).toBe(true);
  });

  it("includes expired + disconnected accounts", async () => {
    const accts = await db
      .select({ status: schema.socialAccounts.status })
      .from(schema.socialAccounts);
    const states = new Set(accts.map((a) => a.status));
    expect(states.has("expired")).toBe(true);
    expect(states.has("revoked")).toBe(true);
    expect(states.has("active")).toBe(true);
  });

  it("credit ledger reconciles to each user's balance", async () => {
    const expected: Record<string, number> = {
      "admin@omnipost.io": 4800,
      "maya@brightwave.agency": 22400,
      "sara@saralin.co": 3150,
      "devon@devoncreates.com": 980,
      "omar@omarbuilds.com": 240,
    };
    for (const [email, bal] of Object.entries(expected)) {
      const [u] = await db.select().from(schema.user).where(eq(schema.user.email, email));
      const [latest] = await db
        .select({ balance: schema.creditLedger.balance })
        .from(schema.creditLedger)
        .where(eq(schema.creditLedger.userId, u!.id))
        .orderBy(desc(schema.creditLedger.seq))
        .limit(1);
      expect(latest?.balance).toBe(bal);
    }
  });

  it("demo logins actually verify (Better Auth credential hash)", async () => {
    const [u] = await db
      .select()
      .from(schema.user)
      .where(eq(schema.user.email, "admin@omnipost.io"));
    const [cred] = await db
      .select()
      .from(schema.account)
      .where(eq(schema.account.userId, u!.id))
      .limit(1);
    expect(cred?.providerId).toBe("credential");
    expect(await verifyPassword(cred!.password!, DEMO_PASSWORD)).toBe(true);
    expect(await verifyPassword(cred!.password!, "wrong-password")).toBe(false);
  });

  it("encrypts connected-account tokens at rest", async () => {
    const [acct] = await db.select().from(schema.socialAccounts).limit(1);
    expect(acct!.encryptedTokens).not.toContain("demo_");
    expect(decryptTokens(acct!.encryptedTokens, KEY).accessToken).toMatch(/^demo_/);
  });

  it("is idempotent — re-running does not duplicate", async () => {
    await seedDatabase(db, { encryptionKey: KEY, nowMs: NOW });
    expect(await tableCount(schema.user)).toBe(5);
    expect(await tableCount(schema.socialAccounts)).toBe(12);
    expect(await tableCount(schema.templates)).toBe(14);
  });

  it("buildCreditLedger ends exactly at the target balance", () => {
    const entries = buildCreditLedger("creator", 3150, NOW);
    expect(entries.at(-1)?.balance).toBe(3150);
    expect(entries[0]?.delta).toBe(5000);
  });
});
