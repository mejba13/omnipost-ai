import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as schema from "@omnipost/db";
import { encryptTokens, generateEncryptionKey, type Database } from "@omnipost/db";
import { processPost, processTarget, RetryablePublishError } from "./process";
import { StubProvider } from "./providers/stub";
import type { Platform } from "./provider";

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

const USER = "user_pub_test";
let client: PGlite;
let pg: PgliteDatabase<typeof schema>;
let db: Database;
const accountIds: Partial<Record<Platform, string>> = {};

async function ensureAccount(platform: Platform): Promise<string> {
  if (accountIds[platform]) return accountIds[platform]!;
  const [row] = await pg
    .insert(schema.socialAccounts)
    .values({
      userId: USER,
      platform,
      externalId: `${platform}-acct`,
      encryptedTokens: encryptTokens({ accessToken: "secret" }),
    })
    .returning({ id: schema.socialAccounts.id });
  accountIds[platform] = row!.id;
  return row!.id;
}

async function makePost(platform: Platform, content: { text?: string; mediaUrls?: string[] }) {
  const accountId = await ensureAccount(platform);
  const [post] = await pg
    .insert(schema.posts)
    .values({
      userId: USER,
      contentJson: { perPlatform: { [platform]: content } },
      status: "scheduled",
      scheduledTime: new Date(),
    })
    .returning({ id: schema.posts.id });
  const [target] = await pg
    .insert(schema.postTargets)
    .values({ postId: post!.id, accountId, platform, targetType: platform })
    .returning({ id: schema.postTargets.id });
  return { postId: post!.id, targetId: target!.id };
}

beforeAll(async () => {
  client = new PGlite();
  pg = drizzle(client, { schema, casing: "snake_case" });
  await migrate(pg, { migrationsFolder });
  await pg.insert(schema.user).values({ id: USER, name: "Pub", email: "pub@test.io" });
  db = pg as unknown as Database;
});

afterAll(async () => {
  await client.close();
});

describe("publisher worker core (FR-09/10)", () => {
  it("publishes a target and rolls the post up to published", async () => {
    const { postId, targetId } = await makePost("twitter", { text: "ship it", mediaUrls: [] });
    const res = await processTarget(db, new StubProvider(), targetId);
    expect(res.status).toBe("published");

    const [t] = await db
      .select()
      .from(schema.postTargets)
      .where(eq(schema.postTargets.id, targetId));
    expect(t?.status).toBe("published");
    expect(t?.publishedUrl).toContain("twitter");

    const [p] = await db.select().from(schema.posts).where(eq(schema.posts.id, postId));
    expect(p?.status).toBe("published");
  });

  it("is idempotent: a published target is skipped", async () => {
    const { targetId } = await makePost("twitter", { text: "once", mediaUrls: [] });
    await processTarget(db, new StubProvider(), targetId);
    const again = await processTarget(db, new StubProvider(), targetId);
    expect(again.status).toBe("skipped");
  });

  it("throws RetryablePublishError on a transient provider failure", async () => {
    const { targetId } = await makePost("linkedin", { text: "retry me", mediaUrls: [] });
    const failing = new StubProvider(new Set(["linkedin"]));
    await expect(processTarget(db, failing, targetId)).rejects.toBeInstanceOf(
      RetryablePublishError,
    );
    const [t] = await db
      .select()
      .from(schema.postTargets)
      .where(eq(schema.postTargets.id, targetId));
    expect(t?.status).not.toBe("published");
  });

  it("fails non-retryably when required media is missing (Instagram)", async () => {
    const { postId, targetId } = await makePost("instagram", { text: "no media", mediaUrls: [] });
    const res = await processTarget(db, new StubProvider(), targetId);
    expect(res.status).toBe("failed");
    const [p] = await db.select().from(schema.posts).where(eq(schema.posts.id, postId));
    expect(p?.status).toBe("failed");
  });

  it("processPost fans out to every target", async () => {
    const accountId = await ensureAccount("threads");
    const [post] = await pg
      .insert(schema.posts)
      .values({
        userId: USER,
        contentJson: { perPlatform: { threads: { text: "hello", mediaUrls: [] } } },
        status: "scheduled",
      })
      .returning({ id: schema.posts.id });
    await pg
      .insert(schema.postTargets)
      .values({ postId: post!.id, accountId, platform: "threads", targetType: "threads" });

    await processPost(db, new StubProvider(), post!.id);
    const [p] = await db.select().from(schema.posts).where(eq(schema.posts.id, post!.id));
    expect(p?.status).toBe("published");
  });
});
