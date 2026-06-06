"use client";
import type { LucideIcon } from "lucide-react";
import { Panel } from "./panel";
import { useCountUp } from "@/lib/use-count-up";

/** A single KPI tile: animated value, label, icon, optional trailing unit/hint. */
export function Metric({
  label,
  value,
  icon: Icon,
  unit,
  hint,
  loading,
  countUp = true,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  unit?: string;
  hint?: string;
  loading?: boolean;
  countUp?: boolean;
}) {
  const animated = useCountUp(countUp ? value : 0);
  const display = countUp ? animated : value;

  return (
    <Panel className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="ds-kicker">{label}</span>
        <span className="flex size-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] text-[var(--color-brand)]">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        {loading ? (
          <span className="ds-skeleton h-8 w-16" />
        ) : (
          <>
            <span className="ds-metric-value tabular-nums">{display.toLocaleString()}</span>
            {unit && <span className="text-sm text-[var(--color-fg-muted)]">{unit}</span>}
          </>
        )}
      </div>
      {hint && <p className="text-xs text-[var(--color-fg-muted)]">{hint}</p>}
    </Panel>
  );
}
