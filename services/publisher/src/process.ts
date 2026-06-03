import { eq } from "drizzle-orm";
import {
  posts,
  postTargets,
  socialAccounts,
  decryptTokens,
  encryptTokens,
  type Database,
} from "@omnipost/db";
import { PLATFORMS, type Platform, type PublishProvider } from "./provider";
import { MediaNormalizationError, normalizeMedia } from "./media";
import { refreshIfNeeded, type TokenRefresher } from "./token";

/** Thrown for transient failures so the queue retries with backoff. */
export class RetryablePublishError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RetryablePublishError";
  }
}

export interface ProcessOptions {
  refresher?: TokenRefresher;
}

interface PerPlatformContent {
  perPlatform?: Record<string, { text?: string; mediaUrls?: string[] }>;
}

/**
 * Publish a single post_target idempotently (PRD §10.4, FR-09/10):
 * - already-published targets are skipped (idempotency)
 * - media is normalized + tokens refreshed before the provider call
 * - success → `published`; non-retryable failure → `failed`;
 *   retryable failure → throws {@link RetryablePublishError} so the queue retries.
 * Recomputes the parent post status afterward.
 */
export async function processTarget(
  db: Database,
  provider: PublishProvider,
  targetId: string,
  opts: ProcessOptions = {},
): Promise<{ status: "skipped" | "published" | "failed" | "retry" }> {
  const [target] = await db.select().from(postTargets).where(eq(postTargets.id, targetId)).limit(1);
  if (!target) throw new Error(`post_target ${targetId} not found`);
  if (target.status === "published") return { status: "skipped" };

  const [post] = await db.select().from(posts).where(eq(posts.id, target.postId)).limit(1);
  const [account] = await db
    .select()
    .from(socialAccounts)
    .where(eq(socialAccounts.id, target.accountId))
    .limit(1);

  if (!post || !account) {
    await fail(db, targetId, "Post or connected account no longer exists.");
    await rollup(db, target.postId);
    return { status: "failed" };
  }

  const platform = target.platform as Platform;
  if (!PLATFORMS.includes(platform)) {
    await fail(db, targetId, `Unsupported platform: ${target.platform}`);
    await rollup(db, target.postId);
    return { status: "failed" };
  }

  await db
    .update(postTargets)
    .set({ status: "publishing", updatedAt: new Date() })
    .where(eq(postTargets.id, targetId));

  const content = (post.contentJson as PerPlatformContent).perPlatform?.[platform] ?? {};

  let mediaUrls: string[];
  try {
    mediaUrls = normalizeMedia(platform, content.mediaUrls ?? []);
  } catch (err) {
    if (err instanceof MediaNormalizationError) {
      await fail(db, targetId, err.message);
      await rollup(db, target.postId);
      return { status: "failed" };
    }
    throw err;
  }

  // Refresh + persist tokens if near expiry (no-op refresher by default).
  const tokens = decryptTokens(account.encryptedTokens);
  const { tokens: fresh, refreshed } = await refreshIfNeeded(platform, tokens, opts.refresher);
  if (refreshed) {
    await db
      .update(socialAccounts)
      .set({ encryptedTokens: encryptTokens(fresh), updatedAt: new Date() })
      .where(eq(socialAccounts.id, account.id));
  }

  const result = await provider.publish({
    idempotencyKey: target.id,
    platform,
    externalAccountId: account.externalId,
    text: content.text ?? "",
    mediaUrls,
  });

  if (result.ok) {
    await db
      .update(postTargets)
      .set({
        status: "published",
        externalPostId: result.externalPostId,
        publishedUrl: result.publishedUrl,
        error: null,
        updatedAt: new Date(),
      })
      .where(eq(postTargets.id, targetId));
    await rollup(db, target.postId);
    return { status: "published" };
  }

  await db
    .update(postTargets)
    .set({ error: result.error, updatedAt: new Date() })
    .where(eq(postTargets.id, targetId));

  if (result.retryable) throw new RetryablePublishError(result.error);

  await fail(db, targetId, result.error);
  await rollup(db, target.postId);
  return { status: "failed" };
}

/** Publish every not-yet-published target of a post (immediate or scheduled run). */
export async function processPost(
  db: Database,
  provider: PublishProvider,
  postId: string,
  opts: ProcessOptions = {},
): Promise<void> {
  const targets = await db.select().from(postTargets).where(eq(postTargets.postId, postId));
  for (const t of targets) {
    if (t.status === "published") continue;
    await processTarget(db, provider, t.id, opts);
  }
}

async function fail(db: Database, targetId: string, error: string): Promise<void> {
  await db
    .update(postTargets)
    .set({ status: "failed", error, updatedAt: new Date() })
    .where(eq(postTargets.id, targetId));
}

/** Recompute the parent post status from its targets (FR-10 status tracking). */
async function rollup(db: Database, postId: string): Promise<void> {
  const targets = await db.select().from(postTargets).where(eq(postTargets.postId, postId));
  if (targets.length === 0) return;
  const allPublished = targets.every((t) => t.status === "published");
  const settled = targets.every((t) => t.status === "published" || t.status === "failed");

  if (allPublished) {
    const url = targets.find((t) => t.publishedUrl)?.publishedUrl ?? null;
    await db
      .update(posts)
      .set({ status: "published", publishedUrl: url, updatedAt: new Date() })
      .where(eq(posts.id, postId));
  } else if (settled) {
    await db
      .update(posts)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(posts.id, postId));
  }
}
