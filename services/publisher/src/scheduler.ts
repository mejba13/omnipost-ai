import { and, eq, isNotNull } from "drizzle-orm";
import { posts, type Database } from "@omnipost/db";
import { enqueuePublish } from "./queue";

/**
 * Scheduler sweep (PRD §10.4): the DB is the source of truth. Posts marked
 * `scheduled` (by the dashboard or public API) are enqueued as delayed jobs.
 * `jobId = postId` dedupes, so re-sweeping is safe.
 */
export async function sweepScheduledPosts(db: Database): Promise<number> {
  const due = await db
    .select({ id: posts.id, scheduledTime: posts.scheduledTime })
    .from(posts)
    .where(and(eq(posts.status, "scheduled"), isNotNull(posts.scheduledTime)));

  for (const p of due) {
    await enqueuePublish(p.id, p.scheduledTime ?? undefined);
  }
  return due.length;
}

export function startScheduler(db: Database, intervalMs = 30_000): NodeJS.Timeout {
  void sweepScheduledPosts(db).catch((err) => console.error("[publisher] sweep failed", err));
  return setInterval(() => {
    void sweepScheduledPosts(db).catch((err) => console.error("[publisher] sweep failed", err));
  }, intervalMs);
}
