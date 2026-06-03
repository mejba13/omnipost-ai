import { describe, it, expect } from "vitest";
import { computeNextFreeSlot } from "./scheduling";
import { normalizeMedia, MediaNormalizationError } from "./media";
import { refreshIfNeeded, type TokenRefresher } from "./token";

describe("computeNextFreeSlot (FR-09 next-free-slot)", () => {
  const from = new Date("2026-07-01T10:15:00Z");

  it("returns the next hourly boundary when nothing is busy", () => {
    expect(computeNextFreeSlot([], { from }).toISOString()).toBe("2026-07-01T11:00:00.000Z");
  });

  it("skips a taken slot", () => {
    const busy = [new Date("2026-07-01T11:00:00Z")];
    expect(computeNextFreeSlot(busy, { from }).toISOString()).toBe("2026-07-01T12:00:00.000Z");
  });

  it("returns the first free slot among several taken", () => {
    const busy = [new Date("2026-07-01T11:00:00Z"), new Date("2026-07-01T12:00:00Z")];
    expect(computeNextFreeSlot(busy, { from }).toISOString()).toBe("2026-07-01T13:00:00.000Z");
  });
});

describe("normalizeMedia", () => {
  it("requires media for Instagram", () => {
    expect(() => normalizeMedia("instagram", [])).toThrow(MediaNormalizationError);
  });

  it("caps to the platform max and allows empty for text platforms", () => {
    expect(normalizeMedia("twitter", [])).toEqual([]);
    const six = Array.from({ length: 6 }, (_, i) => `https://x/${i}.jpg`);
    expect(normalizeMedia("twitter", six)).toHaveLength(4);
  });
});

describe("refreshIfNeeded (token refresh hook)", () => {
  it("does not refresh a token that is not near expiry", async () => {
    const res = await refreshIfNeeded("twitter", {
      accessToken: "a",
      refreshToken: "r",
      expiresAt: Date.now() + 3_600_000,
    });
    expect(res.refreshed).toBe(false);
  });

  it("refreshes an expired token via the refresher", async () => {
    const refresher: TokenRefresher = {
      async refresh(_p, t) {
        return { ...t, accessToken: "new" };
      },
    };
    const res = await refreshIfNeeded(
      "twitter",
      { accessToken: "old", refreshToken: "r", expiresAt: Date.now() - 1000 },
      refresher,
    );
    expect(res.refreshed).toBe(true);
    expect(res.tokens.accessToken).toBe("new");
  });
});
