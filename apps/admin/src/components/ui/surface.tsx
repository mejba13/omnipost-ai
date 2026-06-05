import type { ReactNode } from "react";
import { cn } from "@omnipost/ui";

/*
 * Bento surface — the admin's primary container. Faint top sheen, warm hover
 * border + lift (see globals.css `.bento`). Optional monospace corner index
 * gives the marketing site's numbered-card rhythm.
 */
export function Panel({
  children,
  className,
  index,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  /** Two-digit corner index, e.g. "01". */
  index?: string;
  /** Enable hover lift (use for clickable/stat cards, not static lists). */
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "bento p-6",
        !interactive && "[&:hover]:translate-y-0 [&:hover]:border-[var(--hairline)] [&:hover]:shadow-[var(--shadow-card)]",
        className,
      )}
    >
      {index ? <span className="corner-index">{index}</span> : null}
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  description,
  icon,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      {icon ? (
        <span className="mt-0.5 grid size-9 place-items-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-[var(--color-brand)]">
          {icon}
        </span>
      ) : null}
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-[19px] font-semibold leading-tight text-[var(--color-fg)]">
          {title}
        </h2>
        {description ? (
          <p className="text-sm text-[var(--color-fg-secondary)]">{description}</p>
        ) : null}
      </div>
    </div>
  );
}
