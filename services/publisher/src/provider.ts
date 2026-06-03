import { z } from "zod";

/**
 * Publishing provider abstraction — "the moat" boundary (PRD §16).
 *
 * v1 ships on a swappable provider (self-hosted Postiz per §21 Q1) behind this
 * interface, with a StubProvider for tests. Native per-platform integrations
 * (Phase 2+) implement the same contract without touching the worker.
 */

export const PLATFORMS = ["twitter", "linkedin", "instagram", "threads"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const publishRequestSchema = z.object({
  /** Idempotency key — the worker guarantees at-most-once publish per key (FR-10). */
  idempotencyKey: z.string().min(1),
  platform: z.enum(PLATFORMS),
  /** Provider-specific connected-account handle resolved from social_accounts. */
  externalAccountId: z.string().min(1),
  text: z.string(),
  mediaUrls: z.array(z.string().url()).default([]),
});
export type PublishRequest = z.infer<typeof publishRequestSchema>;

export type PublishResult =
  | { ok: true; externalPostId: string; publishedUrl: string }
  | { ok: false; retryable: boolean; error: string };

export interface PublishProvider {
  readonly name: string;
  /** Publish a single target. Must be idempotent on `request.idempotencyKey`. */
  publish(request: PublishRequest): Promise<PublishResult>;
}
