import type { PublishProvider, PublishRequest, PublishResult } from "../provider";

/**
 * Self-hosted Postiz adapter (PRD §16 / §21 Q1 — chosen v1 path). Talks to a
 * Postiz instance over HTTP. Native per-platform integrations (Phase 2+) can
 * replace this by implementing the same PublishProvider interface.
 *
 * Network/5xx errors are classified retryable; 4xx are not.
 */
export interface PostizConfig {
  baseUrl: string;
  apiKey: string;
}

export class PostizProvider implements PublishProvider {
  readonly name = "postiz";

  constructor(private readonly config: PostizConfig) {}

  async publish(request: PublishRequest): Promise<PublishResult> {
    try {
      const res = await fetch(`${this.config.baseUrl}/public/v1/posts`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: this.config.apiKey,
          "idempotency-key": request.idempotencyKey,
        },
        body: JSON.stringify({
          type: "now",
          posts: [
            {
              integration: { id: request.externalAccountId },
              value: [{ content: request.text, image: request.mediaUrls.map((url) => ({ url })) }],
            },
          ],
        }),
        signal: AbortSignal.timeout(30_000),
      });

      if (!res.ok) {
        return {
          ok: false,
          // 4xx = our request is wrong (don't retry); 5xx = transient.
          retryable: res.status >= 500 || res.status === 429,
          error: `postiz ${res.status}: ${await safeText(res)}`,
        };
      }

      const data = (await res.json().catch(() => ({}))) as {
        postId?: string;
        id?: string;
        releaseURL?: string;
      };
      const externalPostId = data.postId ?? data.id ?? request.idempotencyKey;
      return {
        ok: true,
        externalPostId,
        publishedUrl: data.releaseURL ?? `${this.config.baseUrl}/posts/${externalPostId}`,
      };
    } catch (err) {
      // Network errors / timeouts are transient.
      return { ok: false, retryable: true, error: `postiz network error: ${String(err)}` };
    }
  }
}

async function safeText(res: Response): Promise<string> {
  try {
    return (await res.text()).slice(0, 200);
  } catch {
    return "<no body>";
  }
}
