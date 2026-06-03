import type { Platform } from "./provider";

/**
 * Per-platform media specs + normalization (PRD §10.4). v1 enforces count/
 * presence rules; the body is the extension point for real normalization
 * (aspect-ratio crop, duration trim, transcode) once native integrations land.
 */
export interface MediaSpec {
  maxMedia: number;
  mediaRequired: boolean;
}

export const MEDIA_SPECS: Record<Platform, MediaSpec> = {
  twitter: { maxMedia: 4, mediaRequired: false },
  linkedin: { maxMedia: 9, mediaRequired: false },
  instagram: { maxMedia: 10, mediaRequired: true },
  threads: { maxMedia: 10, mediaRequired: false },
};

/** Thrown for media that can't satisfy a platform's rules (non-retryable). */
export class MediaNormalizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaNormalizationError";
  }
}

/** Validate + normalize media for a platform. Returns the media to publish. */
export function normalizeMedia(platform: Platform, mediaUrls: string[]): string[] {
  const spec = MEDIA_SPECS[platform];
  if (spec.mediaRequired && mediaUrls.length === 0) {
    throw new MediaNormalizationError(`${platform} requires at least one media item.`);
  }
  // Cap to the platform maximum (extra items are dropped, not an error).
  return mediaUrls.slice(0, spec.maxMedia);
}
