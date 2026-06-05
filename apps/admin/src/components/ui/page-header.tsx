import type { ReactNode } from "react";
import { Reveal } from "./reveal";

/*
 * Standard page header — a monospace kicker, a display title, and a muted
 * lede. One format across every admin page for a consistent rhythm.
 */
export function PageHeader({
  kicker,
  title,
  description,
  action,
}: {
  kicker: string;
  title: string;
  description: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Reveal
      as="header"
      className="flex flex-col gap-4 border-b border-[var(--hairline)] pb-7 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="flex flex-col gap-2.5">
        <span className="kicker flex items-center gap-2">
          <span
            aria-hidden
            className="inline-block size-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]"
          />
          {kicker}
        </span>
        <h1 className="font-display text-3xl font-bold leading-none tracking-tight text-[var(--color-fg)] sm:text-4xl">
          {title}
        </h1>
        <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--color-fg-secondary)]">
          {description}
        </p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}
