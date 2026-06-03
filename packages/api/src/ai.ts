import type { Platform } from "@omnipost/db";
import { PLATFORM_RULES, type PlatformContent } from "./validation";

/**
 * Client for the Python AI service (services/ai, PRD §10.5). When AI_SERVICE_URL
 * is unset or unreachable, falls back to a deterministic local generator so the
 * Agent flow works end-to-end in dev/test without the service running.
 */
export interface GenerateDraftsInput {
  topic: string;
  platforms: Platform[];
  voice?: string;
}

export type Drafts = Record<string, PlatformContent>;

function fallbackDraft(topic: string, platform: Platform): PlatformContent {
  const rules = PLATFORM_RULES[platform];
  const base = `${topic}\n\nHere's why it matters for ${platform} — and the one move to make today.`;
  const text = Array.from(base).slice(0, rules.maxChars).join("");
  return { text, mediaUrls: [] };
}

export async function generateDrafts({
  topic,
  platforms,
  voice,
}: GenerateDraftsInput): Promise<Drafts> {
  const base = process.env.AI_SERVICE_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/write`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic, platforms, voice }),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) {
        const data = (await res.json()) as { drafts?: Drafts };
        if (data.drafts) return data.drafts;
      }
    } catch {
      // fall through to local generator
    }
  }
  return Object.fromEntries(platforms.map((p) => [p, fallbackDraft(topic, p)]));
}

export interface GeneratedImage {
  url: string;
  creditsUsed: number;
}

/** Credit-metered image generation (FR-07). Falls back to a placeholder URL. */
export async function generateImage(input: {
  prompt: string;
  size?: string;
}): Promise<GeneratedImage> {
  const size = input.size ?? "1024x1024";
  const base = process.env.AI_SERVICE_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/image`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: input.prompt, size }),
        signal: AbortSignal.timeout(60_000),
      });
      if (res.ok) {
        const data = (await res.json()) as { url?: string; credits_used?: number };
        if (data.url) return { url: data.url, creditsUsed: data.credits_used ?? 1 };
      }
    } catch {
      // fall through to placeholder
    }
  }
  return { url: `https://placehold.co/${size}/0A0E1A/3B82F6?text=OmniPost`, creditsUsed: 1 };
}
