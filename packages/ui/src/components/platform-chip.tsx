import * as React from "react";
import { cn } from "../lib/utils";

/** Launch platforms (PRD §21 Q5) plus the full target set (PRD Appendix A). */
export type Platform =
  | "twitter"
  | "linkedin"
  | "instagram"
  | "threads"
  | "tiktok"
  | "youtube"
  | "facebook"
  | "reddit"
  | "bluesky";

interface PlatformMeta {
  label: string;
  /** Per-platform accent dot color (color is never the sole signal — label is shown too). */
  accent: string;
}

export const PLATFORMS: Record<Platform, PlatformMeta> = {
  twitter: { label: "X", accent: "#FFFFFF" },
  linkedin: { label: "LINKEDIN", accent: "#0A66C2" },
  instagram: { label: "IG", accent: "#E1306C" },
  threads: { label: "THREADS", accent: "#CCCCCC" },
  tiktok: { label: "TIKTOK", accent: "#25F4EE" },
  youtube: { label: "YOUTUBE", accent: "#FF0000" },
  facebook: { label: "FACEBOOK", accent: "#1877F2" },
  reddit: { label: "REDDIT", accent: "#FF4500" },
  bluesky: { label: "BLUESKY", accent: "#0085FF" },
};

export interface PlatformChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  platform: Platform;
}

/** Small monospace platform label with a per-platform accent dot (PRD §13.5). */
export function PlatformChip({ platform, className, ...props }: PlatformChipProps) {
  const meta = PLATFORMS[platform];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-subtle)] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--color-fg-secondary)]",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ backgroundColor: meta.accent }}
      />
      {meta.label}
    </span>
  );
}
