"use client";
import { Card, StatusPill, type PostStatus } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function PublishHealthPage() {
  const q = trpc.admin.publishHealth.useQuery();
  return (
    <div className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Publish Health</h1>
        <p className="text-[var(--color-fg-secondary)]">Per-platform target outcomes (FR-13).</p>
      </header>
      <Card>
        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {q.data?.length ? (
            q.data.map((r) => (
              <div
                key={`${r.platform}-${r.status}`}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span className="font-mono text-xs uppercase text-[var(--color-fg-secondary)]">
                  {r.platform}
                </span>
                <StatusPill status={r.status as PostStatus} />
                <span className="font-mono text-[var(--color-fg)]">{r.n}</span>
              </div>
            ))
          ) : (
            <p className="py-2 text-sm text-[var(--color-fg-muted)]">No publish activity yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
