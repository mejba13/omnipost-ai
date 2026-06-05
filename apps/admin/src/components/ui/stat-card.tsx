"use client";
import type { ReactNode } from "react";
import { cn } from "@omnipost/ui";
import { Panel } from "./surface";
import { useCountUp } from "./use-count-up";

/*
 * KPI stat card — icon chip, a high-contrast figure (count-up animated), a
 * mono label, and a hint pinned to a hairline baseline so the card's height
 * reads as intentional. Numbers default to near-white for crisp hierarchy;
 * `tone` lets a metric carry semantic color (e.g. failed → danger).
 */
export function StatCard({
  label,
  value,
  icon,
  index,
  hint,
  tone = "default",
}: {
  label: string;
  value: number | string | undefined;
  icon: ReactNode;
  index: string;
  hint?: string;
  tone?: "default" | "danger" | "success";
}) {
  const loading = value === undefined;
  const numeric = typeof value === "number" ? value : null;
  const counted = useCountUp(numeric);
  const shown = numeric !== null ? counted : value;

  const toneClass =
    tone === "danger"
      ? "text-[var(--color-danger)]"
      : tone === "success"
        ? "text-[var(--color-success)]"
        : "text-[var(--color-fg)]";

  return (
    <Panel index={index} interactive className="flex flex-col gap-4">
      <span className="grid size-10 place-items-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-[var(--color-brand)]">
        {icon}
      </span>
      <div className="flex flex-col gap-2">
        {loading ? (
          <span className="h-10 w-20 animate-pulse rounded-md bg-[var(--color-subtle)]" aria-hidden />
        ) : (
          <span
            className={cn(
              "font-display text-[2.4rem] font-bold leading-none tracking-tight tabular-nums",
              toneClass,
            )}
          >
            {shown}
          </span>
        )}
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-fg-secondary)]">
          {label}
        </span>
      </div>
      {hint ? (
        <div className="mt-auto border-t border-[var(--hairline)] pt-3">
          <span className="text-xs text-[var(--color-fg-muted)]">{hint}</span>
        </div>
      ) : null}
    </Panel>
  );
}
