"use client";
import { PlatformChip, PLATFORMS, type Platform } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";
import { PageHeader, Reveal, Panel, ListPanel, TargetStatusPill, ActivityIcon } from "@/components/ui";

const isPlatform = (p: string): p is Platform => p in PLATFORMS;

// post_targets status vocabulary (not the narrower posts.status enum).
const SUMMARY = ["published", "pending", "failed"] as const;

export default function PublishHealthPage() {
  const q = trpc.admin.publishHealth.useQuery();
  const rows = q.data ?? [];

  // Single pass: bucket counts by status and track the largest for bar scaling.
  let max = 1;
  const totals: Record<string, number> = {};
  for (const r of rows) {
    totals[r.status] = (totals[r.status] ?? 0) + r.n;
    if (r.n > max) max = r.n;
  }

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        kicker="FR-13 · Reliability"
        title="Publish Health"
        description="Per-platform delivery outcomes across the queue. The publisher targets ≥ 99% success with retries and graceful per-platform degradation."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {SUMMARY.map((status, i) => (
          <Reveal key={status} index={i + 1}>
            <Panel interactive className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-display text-3xl font-bold text-[var(--color-fg)]">
                  {q.data ? (totals[status] ?? 0).toLocaleString() : "—"}
                </span>
                <TargetStatusPill status={status} />
              </div>
            </Panel>
          </Reveal>
        ))}
      </div>

      <Reveal index={4}>
        <ListPanel
          title="Breakdown"
          description="Target counts grouped by platform and status."
          icon={<ActivityIcon className="size-[18px]" />}
          isLoading={q.isLoading}
          loadingRows={5}
          isEmpty={!rows.length}
          emptyIcon={<ActivityIcon className="size-5" />}
          emptyLabel="No publish activity yet."
        >
          {rows.length ? (
            <div className="flex flex-col divide-y divide-[var(--hairline)]">
              {rows.map((r) => (
                  <div
                    key={`${r.platform}-${r.status}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 sm:grid-cols-[160px_1fr_auto]"
                  >
                    <div className="flex items-center">
                      {isPlatform(r.platform) ? (
                        <PlatformChip platform={r.platform} />
                      ) : (
                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-fg-secondary)]">
                          {r.platform}
                        </span>
                      )}
                    </div>
                    <div className="hidden items-center gap-3 sm:flex">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-subtle)]">
                        <div
                          className="h-full rounded-full bg-brand-gradient transition-[width] duration-700 ease-[var(--ease-entrance)]"
                          style={{ width: `${(r.n / max) * 100}%` }}
                        />
                      </div>
                      <TargetStatusPill status={r.status} />
                    </div>
                    <div className="flex items-center justify-end gap-3">
                      <span className="sm:hidden">
                        <TargetStatusPill status={r.status} />
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[var(--color-fg)]">
                        {r.n.toLocaleString()}
                      </span>
                    </div>
                  </div>
              ))}
            </div>
          ) : null}
        </ListPanel>
      </Reveal>
    </div>
  );
}
