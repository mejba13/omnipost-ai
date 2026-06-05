import type { ReactNode } from "react";
import { Panel } from "./surface";

/*
 * KPI stat card — icon chip, label, and a big gradient figure. Shows a
 * shimmering skeleton while `value` is undefined (loading).
 */
export function StatCard({
  label,
  value,
  icon,
  index,
  hint,
}: {
  label: string;
  value: number | string | undefined;
  icon: ReactNode;
  index: string;
  hint?: string;
}) {
  const loading = value === undefined;
  return (
    <Panel index={index} interactive className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-[var(--color-brand)]">
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        {loading ? (
          <span className="h-10 w-20 animate-pulse rounded-md bg-[var(--color-subtle)]" aria-hidden />
        ) : (
          <span className="font-display text-[2.6rem] font-bold leading-none tracking-tight text-brand-gradient">
            {value}
          </span>
        )}
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-fg-secondary)]">
          {label}
        </span>
        {hint ? <span className="text-xs text-[var(--color-fg-muted)]">{hint}</span> : null}
      </div>
    </Panel>
  );
}
