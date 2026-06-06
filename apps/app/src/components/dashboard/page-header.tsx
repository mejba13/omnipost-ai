import type { ReactNode } from "react";

/**
 * Standard page header: monospace kicker + display title + supporting copy,
 * with an optional actions slot on the right. Used at the top of every page.
 */
export function PageHeader({
  kicker,
  title,
  description,
  actions,
}: {
  kicker: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1.5">
        <span className="ds-kicker">{kicker}</span>
        <h1 className="ds-page-title">{title}</h1>
        {description && (
          <p className="max-w-2xl text-[15px] text-[var(--color-fg-secondary)]">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2.5">{actions}</div>}
    </header>
  );
}
