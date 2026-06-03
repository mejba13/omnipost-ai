import { Queue, type ConnectionOptions } from "bullmq";
import IORedis from "ioredis";

/** Durable publish queue (PRD §10.4): BullMQ on Redis. */
export const PUBLISH_QUEUE = "omnipost-publish";

export interface PublishJob {
  postId: string;
}

let _connection: IORedis | undefined;
export function getConnection(): IORedis {
  if (!_connection) {
    _connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
      maxRetriesPerRequest: null,
    });
  }
  return _connection;
}

/**
 * BullMQ connection. The cast bridges a nominal type mismatch between our
 * ioredis and BullMQ's bundled copy — the instance is runtime-compatible.
 */
export function bullConnection(): ConnectionOptions {
  return getConnection() as unknown as ConnectionOptions;
}

let _queue: Queue<PublishJob> | undefined;
export function getPublishQueue(): Queue<PublishJob> {
  if (!_queue) _queue = new Queue<PublishJob>(PUBLISH_QUEUE, { connection: bullConnection() });
  return _queue;
}

/**
 * Enqueue a post for publishing. `runAt` in the future becomes a delayed job;
 * omitted/past = immediate. `jobId = postId` gives queue-level idempotency
 * (no duplicate in-flight job for the same post) — supports immediate,
 * scheduled, and next-free-slot (FR-09).
 */
export async function enqueuePublish(postId: string, runAt?: Date): Promise<void> {
  const delay = runAt ? Math.max(0, runAt.getTime() - Date.now()) : 0;
  await getPublishQueue().add(
    "publish",
    { postId },
    {
      jobId: postId,
      delay,
      attempts: 5,
      backoff: { type: "exponential", delay: 5_000 },
      removeOnComplete: true,
      removeOnFail: false,
    },
  );
}
