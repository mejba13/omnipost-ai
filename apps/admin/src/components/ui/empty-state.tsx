import type { ReactNode } from "react";

/* Consistent empty / zero-data state for list panels. */
export function EmptyState({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      {icon ? (
        <span className="grid size-11 place-items-center rounded-full border border-[var(--hairline)] bg-[var(--surface-2)] text-[var(--color-fg-muted)]">
          {icon}
        </span>
      ) : null}
      <p className="text-sm text-[var(--color-fg-muted)]">{children}</p>
    </div>
  );
}

/* Row skeleton placeholder while a list query is loading. */
export function RowSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col divide-y divide-[var(--hairline)]" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-4">
          <div className="flex flex-col gap-2">
            <span className="h-3.5 w-40 animate-pulse rounded bg-[var(--color-subtle)]" />
            <span className="h-3 w-24 animate-pulse rounded bg-[var(--color-subtle)]" />
          </div>
          <span className="h-8 w-20 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-subtle)]" />
        </div>
      ))}
    </div>
  );
}
