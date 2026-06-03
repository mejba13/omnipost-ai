import { z } from "zod";
import type { Platform } from "@omnipost/db";

/**
 * Per-platform format validation (FR-05). Enforced before a post can be
 * scheduled/published, and surfaced live in the per-platform editor.
 * Launch set = X, LinkedIn, Instagram, Threads (PRD §21 Q5).
 */
export interface PlatformRules {
  maxChars: number;
  maxMedia: number;
  /** At least one media item is required (e.g. Instagram is media-first). */
  mediaRequired: boolean;
}

export const PLATFORM_RULES: Record<Platform, PlatformRules> = {
  twitter: { maxChars: 280, maxMedia: 4, mediaRequired: false },
  linkedin: { maxChars: 3000, maxMedia: 9, mediaRequired: false },
  instagram: { maxChars: 2200, maxMedia: 10, mediaRequired: true },
  threads: { maxChars: 500, maxMedia: 10, mediaRequired: false },
  // Remaining platforms (Phase 2+ expansion) — sensible defaults until launched.
  tiktok: { maxChars: 2200, maxMedia: 1, mediaRequired: true },
  youtube: { maxChars: 5000, maxMedia: 1, mediaRequired: true },
  facebook: { maxChars: 63206, maxMedia: 10, mediaRequired: false },
  reddit: { maxChars: 40000, maxMedia: 1, mediaRequired: false },
  bluesky: { maxChars: 300, maxMedia: 4, mediaRequired: false },
};

export const platformContentSchema = z.object({
  text: z.string().default(""),
  mediaUrls: z.array(z.string().url()).default([]),
});
export type PlatformContent = z.infer<typeof platformContentSchema>;

export interface ValidationIssue {
  code: "too_long" | "too_many_media" | "media_required" | "empty";
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  charCount: number;
  charsRemaining: number;
}

/** Validate one platform's content against its rules. Pure + synchronous. */
export function validatePlatformContent(
  platform: Platform,
  content: PlatformContent,
): ValidationResult {
  const rules = PLATFORM_RULES[platform];
  const charCount = Array.from(content.text).length;
  const issues: ValidationIssue[] = [];

  if (charCount > rules.maxChars) {
    issues.push({
      code: "too_long",
      message: `${charCount}/${rules.maxChars} characters for ${platform}.`,
    });
  }
  if (content.mediaUrls.length > rules.maxMedia) {
    issues.push({
      code: "too_many_media",
      message: `${content.mediaUrls.length} media items; ${platform} allows ${rules.maxMedia}.`,
    });
  }
  if (rules.mediaRequired && content.mediaUrls.length === 0) {
    issues.push({
      code: "media_required",
      message: `${platform} requires at least one media item.`,
    });
  }
  if (charCount === 0 && content.mediaUrls.length === 0) {
    issues.push({ code: "empty", message: "Post is empty." });
  }

  return {
    valid: issues.length === 0,
    issues,
    charCount,
    charsRemaining: rules.maxChars - charCount,
  };
}
