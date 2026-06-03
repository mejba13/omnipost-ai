import { Worker } from "bullmq";
import { getDb } from "@omnipost/db";
import { createProvider } from "./providers";
import { processPost } from "./process";
import { bullConnection, PUBLISH_QUEUE, type PublishJob } from "./queue";
import { startScheduler } from "./scheduler";

/**
 * Publisher worker entrypoint (PRD §10.4). Consumes the durable publish queue,
 * fans each post out to its targets, and runs the scheduler sweep. Retries +
 * backoff are configured on the jobs (see queue.ts); idempotency + status
 * tracking live in process.ts.
 */
function main(): void {
  const db = getDb();
  const provider = createProvider();

  const worker = new Worker<PublishJob>(
    PUBLISH_QUEUE,
    async (job) => {
      await processPost(db, provider, job.data.postId);
    },
    { connection: bullConnection(), concurrency: 5 },
  );

  worker.on("completed", (job) => console.log(`[publisher] published post ${job.data.postId}`));
  worker.on("failed", (job, err) =>
    console.error(`[publisher] post ${job?.data.postId} failed: ${err.message}`),
  );

  startScheduler(db);
  console.log(`[publisher] worker started (provider=${provider.name})`);
}

main();
