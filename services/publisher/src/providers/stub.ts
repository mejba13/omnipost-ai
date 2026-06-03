import type { PublishProvider, PublishRequest, PublishResult } from "../provider";

/**
 * In-memory provider for local dev + tests. Records publishes, enforces
 * idempotency, and can be told to fail a platform to exercise retry paths.
 */
export class StubProvider implements PublishProvider {
  readonly name = "stub";
  private readonly seen = new Map<string, PublishResult>();

  constructor(private readonly failPlatforms: ReadonlySet<string> = new Set()) {}

  async publish(request: PublishRequest): Promise<PublishResult> {
    const existing = this.seen.get(request.idempotencyKey);
    if (existing) return existing;

    const result: PublishResult = this.failPlatforms.has(request.platform)
      ? { ok: false, retryable: true, error: `stub: ${request.platform} configured to fail` }
      : {
          ok: true,
          externalPostId: `stub_${request.idempotencyKey}`,
          publishedUrl: `https://stub.omnipost.io/${request.platform}/${request.idempotencyKey}`,
        };

    this.seen.set(request.idempotencyKey, result);
    return result;
  }
}
