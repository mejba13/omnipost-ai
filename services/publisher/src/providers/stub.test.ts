import { describe, it, expect } from "vitest";
import { StubProvider } from "./stub";
import type { PublishRequest } from "../provider";

const req = (overrides: Partial<PublishRequest> = {}): PublishRequest => ({
  idempotencyKey: "post-1:twitter",
  platform: "twitter",
  externalAccountId: "acct-123",
  text: "Ship faster. Post everywhere.",
  mediaUrls: [],
  ...overrides,
});

describe("StubProvider", () => {
  it("publishes successfully and returns a published URL", async () => {
    const provider = new StubProvider();
    const result = await provider.publish(req());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.publishedUrl).toContain("twitter");
      expect(result.externalPostId).toBe("stub_post-1:twitter");
    }
  });

  it("is idempotent on idempotencyKey (at-most-once publish, FR-10)", async () => {
    const provider = new StubProvider();
    const first = await provider.publish(req());
    const second = await provider.publish(req({ text: "different text, same key" }));
    expect(second).toEqual(first);
  });

  it("surfaces a retryable failure for a configured-failing platform", async () => {
    const provider = new StubProvider(new Set(["linkedin"]));
    const result = await provider.publish(req({ platform: "linkedin", idempotencyKey: "p2:li" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.retryable).toBe(true);
  });
});
