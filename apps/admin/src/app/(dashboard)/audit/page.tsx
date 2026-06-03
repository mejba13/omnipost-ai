"use client";
import { Card } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function AuditPage() {
  const q = trpc.admin.audit.useQuery();
  return (
    <div className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Audit Log</h1>
        <p className="text-[var(--color-fg-secondary)]">
          Every privileged action is recorded (FR-13).
        </p>
      </header>
      <Card>
        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {q.data?.length ? (
            q.data.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-2 text-sm">
                <span className="font-mono text-xs text-[var(--color-fg)]">{a.action}</span>
                <span className="text-xs text-[var(--color-fg-muted)]">
                  {a.targetType ?? ""} {a.targetId ?? ""}
                </span>
                <span className="text-xs text-[var(--color-fg-muted)]">
                  {new Date(a.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          ) : (
            <p className="py-2 text-sm text-[var(--color-fg-muted)]">No audit entries yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
