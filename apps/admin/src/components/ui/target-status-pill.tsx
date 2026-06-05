/*
 * Status pill for **post_targets**, whose status vocabulary is broader than
 * the `posts.status` enum that @omnipost/ui's `StatusPill` covers (it adds
 * `pending`/`publishing`/`skipped`). Unknown values fall back to a neutral
 * chip rather than crashing. Color is always paired with a text label.
 */
const TARGET_STATUS: Record<string, { label: string; color: string }> = {
  draft: { label: "Draft", color: "var(--color-fg-muted)" },
  scheduled: { label: "Scheduled", color: "var(--color-warning)" },
  pending: { label: "Pending", color: "var(--color-warning)" },
  publishing: { label: "Publishing", color: "var(--color-brand)" },
  published: { label: "Published", color: "var(--color-success)" },
  failed: { label: "Failed", color: "var(--color-danger)" },
  skipped: { label: "Skipped", color: "var(--color-fg-muted)" },
};

export function TargetStatusPill({ status }: { status: string }) {
  const meta = TARGET_STATUS[status] ?? {
    label: status.charAt(0).toUpperCase() + status.slice(1),
    color: "var(--color-fg-muted)",
  };
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--hairline)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium"
      style={{ color: meta.color }}
    >
      <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  );
}
