import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Centered empty state: glowing icon, headline, supporting copy, optional CTA. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="ds-empty">
      <span className="ds-empty-icon">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <p className="font-display text-lg font-semibold text-[var(--color-fg)]">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-[var(--color-fg-secondary)]">{description}</p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
