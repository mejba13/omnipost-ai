import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as schema from "@omnipost/db";
import { generateEncryptionKey, type Database } from "@omnipost/db";
import { appRouter } from "./root";
import { createCallerFactory } from "./trpc";
import { createDirectContext } from "./context";

// Token encryption key for the accounts.connect path (FR-02).
process.env.TOKEN_ENCRYPTION_KEY = generateEncryptionKey();

const migrationsFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "db", "drizzle");

const createCaller = createCallerFactory(appRouter);
const USER = "user_api_test";
let client: PGlite;
let db: Database;

beforeAll(async () => {
  client = new PGlite();
  const pg = drizzle(client, { schema, casing: "snake_case" });
  await migrate(pg, { migrationsFolder });
  await pg.insert(schema.user).values({ id: USER, name: "API Test", email: "api@test.io" });
  await pg.insert(schema.templates).values({
    name: "Hook → Insight → CTA",
    category: "thought-leadership",
    structureJson: { blocks: ["hook", "cta"] },
  });
  db = pg as unknown as Database;
});

afterAll(async () => {
  await client.close();
});

function caller() {
  return createCaller(createDirectContext({ db, userId: USER }));
}

describe("tRPC routers (core loop)", () => {
  it("rejects unauthenticated access (protectedProcedure)", async () => {
    const anon = createCaller(createDirectContext({ db, userId: null }));
    await expect(anon.users.me()).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("users.me returns the current profile", async () => {
    const me = await caller().users.me();
    expect(me?.email).toBe("api@test.io");
  });

  it("templates.list returns the seeded library (FR-04)", async () => {
    const list = await caller().templates.list();
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("api keys: create returns plaintext once, list exposes only the prefix (FR-12)", async () => {
    const created = await caller().apiKeys.create({ name: "ci" });
    expect(created.key).toMatch(/^op_live_/);
    const list = await caller().apiKeys.list();
    expect(list[0]).toMatchObject({ name: "ci", prefix: created.prefix });
    expect(JSON.stringify(list)).not.toContain(created.key);
    await caller().apiKeys.revoke({ id: created.id });
    expect(await caller().apiKeys.list()).toHaveLength(0);
  });

  it("accounts: connect stores encrypted tokens, list omits them (FR-02)", async () => {
    await caller().accounts.connect({
      platform: "twitter",
      externalId: "x-123",
      accessToken: "super-secret-token",
    });
    const list = await caller().accounts.list();
    expect(list).toHaveLength(1);
    expect(JSON.stringify(list)).not.toContain("super-secret-token");
  });

  it("posts.validate enforces per-platform limits (FR-05)", async () => {
    const ok = await caller().posts.validate({
      platform: "twitter",
      content: { text: "short", mediaUrls: [] },
    });
    expect(ok.valid).toBe(true);
    const tooLong = await caller().posts.validate({
      platform: "twitter",
      content: { text: "x".repeat(300), mediaUrls: [] },
    });
    expect(tooLong.valid).toBe(false);
    expect(tooLong.issues[0]?.code).toBe("too_long");
  });

  it("agent.generate produces drafts and saves a draft post (FR-03)", async () => {
    const res = await caller().agent.generate({
      topic: "how solopreneurs build distribution",
      platforms: ["twitter", "linkedin"],
    });
    expect(res.drafts.twitter?.text.length).toBeGreaterThan(0);
    expect(res.post.status).toBe("draft");
  });

  it("end-to-end: generate → schedule to a connected account (Flow A)", async () => {
    const c = caller();
    const account = (await c.accounts.list())[0]!;
    const { post } = await c.agent.generate({
      topic: "ship faster",
      platforms: ["twitter"],
    });
    const scheduledTime = new Date("2026-07-01T15:00:00Z");
    const updated = await c.posts.schedule({
      id: post.id,
      scheduledTime,
      accountIds: [account.id],
    });
    expect(updated.status).toBe("scheduled");
    const { targets } = await c.posts.get({ id: post.id });
    expect(targets).toHaveLength(1);
    expect(targets[0]?.platform).toBe("twitter");
  });

  it("credits: admin grant updates balance + ledger; non-admin grant is forbidden (FR-11/13)", async () => {
    expect((await caller().credits.balance()).balance).toBe(0);

    // Non-admin cannot grant.
    await expect(caller().credits.grant({ userId: USER, delta: 100, reason: "x" })).rejects.toThrow(
      /FORBIDDEN/,
    );

    // Admin grants 1250, then the user consumes 50.
    const admin = createCaller(createDirectContext({ db, userId: USER, role: "admin" }));
    await admin.credits.grant({ userId: USER, delta: 1250, reason: "plan.starter.refill" });
    await admin.credits.grant({ userId: USER, delta: -50, reason: "image.generate" });

    expect((await caller().credits.balance()).balance).toBe(1200);
    const ledger = await caller().credits.ledger();
    expect(ledger).toHaveLength(2);
    expect(ledger[0]?.balance).toBe(1200);
  });
});
