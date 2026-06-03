import * as React from "react";
import { CheckCircle2, Clock, FileText, XCircle, type LucideIcon } from "lucide-react";
import { cn } from "../lib/utils";

/** Mirrors the `posts.status` enum in packages/db (PRD §12). */
export type PostStatus = "draft" | "scheduled" | "published" | "failed";

interface StatusMeta {
  label: string;
  icon: LucideIcon;
  className: string;
}

const STATUS: Record<PostStatus, StatusMeta> = {
  draft: {
    label: "Draft",
    icon: FileText,
    className: "text-[var(--color-fg-secondary)] border-[var(--color-border)]",
  },
  scheduled: {
    label: "Scheduled",
    icon: Clock,
    className: "text-[var(--color-warning)] border-[var(--color-warning)]/40",
  },
  published: {
    label: "Published",
    icon: CheckCircle2,
    className: "text-[var(--color-success)] border-[var(--color-success)]/40",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    className: "text-[var(--color-danger)] border-[var(--color-danger)]/40",
  },
};

export interface StatusPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: PostStatus;
}

/** Status pill — pairs color with an icon + text so color is never the sole signal (PRD §13.8). */
export function StatusPill({ status, className, ...props }: StatusPillProps) {
  const meta = STATUS[status];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border bg-[var(--color-elevated)] px-2.5 py-1 text-xs font-medium",
        meta.className,
        className,
      )}
      {...props}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
