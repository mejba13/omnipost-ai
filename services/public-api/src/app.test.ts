import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as schema from "@omnipost/db";
import { encryptTokens, generateEncryptionKey, type Database } from "@omnipost/db";
import { generateApiKey } from "@omnipost/api/keys";
import { createApp } from "./app";

process.env.TOKEN_ENCRYPTION_KEY = generateEncryptionKey();

const migrationsFolder = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "..",
  "packages",
  "db",
  "drizzle",
);

let client: PGlite;
let db: Database;
const enqueued: string[] = [];

// Paid user with an account; unpaid (trial) user for the gate test.
const PAID = "user_paid";
const TRIAL = "user_trial";
let paidKey = "";
let trialKey = "";
let accountId = "";

let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  client = new PGlite();
  const pg: PgliteDatabase<typeof schema> = drizzle(client, { schema, casing: "snake_case" });
  await migrate(pg, { migrationsFolder });

  await pg.insert(schema.user).values([
    { id: PAID, name: "Paid", email: "paid@test.io" },
    { id: TRIAL, name: "Trial", email: "trial@test.io" },
  ]);
  await pg.insert(schema.subscriptions).values([
    { userId: PAID, plan: "starter", status: "active" },
    { userId: TRIAL, plan: "starter", status: "trialing" },
  ]);

  const paid = generateApiKey();
  const trial = generateApiKey();
  paidKey = paid.key;
  trialKey = trial.key;
  await pg.insert(schema.apiKeys).values([
    { userId: PAID, name: "k", prefix: paid.prefix, hashedKey: paid.hashedKey },
    { userId: TRIAL, name: "k", prefix: trial.prefix, hashedKey: trial.hashedKey },
  ]);

  const [acct] = await pg
    .insert(schema.socialAccounts)
    .values({
      userId: PAID,
      platform: "twitter",
      externalId: "x-1",
      encryptedTokens: encryptTokens({ accessToken: "t" }),
    })
    .returning({ id: schema.socialAccounts.id });
  accountId = acct!.id;

  db = pg as unknown as Database;
  app = createApp({ db, enqueue: async (id) => void enqueued.push(id) });
});

afterAll(async () => {
  await client.close();
});

const auth = (key: string) => ({ "omnipost-api-key": key });

describe("public REST API /v2 (PRD §11)", () => {
  it("serves unauthenticated health + OpenAPI doc", async () => {
    expect((await app.request("/health")).status).toBe(200);
    const doc = await app.request("/openapi.json");
    expect(doc.status).toBe(200);
    await expect(doc.json()).resolves.toMatchObject({ openapi: "3.0.0" });
  });

  it("rejects missing/invalid keys (401)", async () => {
    expect((await app.request("/v2/users/me/accounts")).status).toBe(401);
    expect(
      (await app.request("/v2/users/me/accounts", { headers: auth("op_live_bogus") })).status,
    ).toBe(401);
  });

  it("gates non-paid (trial) plans (403)", async () => {
    const res = await app.request("/v2/users/me/accounts", { headers: auth(trialKey) });
    expect(res.status).toBe(403);
  });

  it("lists connected accounts for a paid key (200)", async () => {
    const res = await app.request("/v2/users/me/accounts", { headers: auth(paidKey) });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { id: string }[];
    expect(body[0]?.id).toBe(accountId);
  });

  it("creates + schedules a post and enqueues it (201)", async () => {
    const res = await app.request("/v2/posts", {
      method: "POST",
      headers: { ...auth(paidKey), "content-type": "application/json" },
      body: JSON.stringify({
        post: { accountId, content: { text: "Ship faster. Post everywhere." } },
        scheduledTime: "2026-07-12T15:00:00.000Z",
      }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as { id: string; status: string };
    expect(body.status).toBe("scheduled");
    expect(enqueued).toContain(body.id);

    const status = await app.request(`/v2/posts/${body.id}`, { headers: auth(paidKey) });
    expect(status.status).toBe(200);
  });

  it("rejects content that violates platform limits (400)", async () => {
    const res = await app.request("/v2/posts", {
      method: "POST",
      headers: { ...auth(paidKey), "content-type": "application/json" },
      body: JSON.stringify({
        post: { accountId, content: { text: "x".repeat(300) } },
      }),
    });
    expect(res.status).toBe(400);
  });

  it("returns next free calendar slots", async () => {
    const res = await app.request("/v2/calendar/slots?count=3", { headers: auth(paidKey) });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { slots: string[] };
    expect(body.slots).toHaveLength(3);
  });
});
