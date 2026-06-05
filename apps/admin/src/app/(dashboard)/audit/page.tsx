"use client";
import { trpc } from "@/lib/trpc";
import { PageHeader, Reveal, ListPanel, ScrollIcon } from "@/components/ui";

export default function AuditPage() {
  const q = trpc.admin.audit.useQuery();

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        kicker="FR-13 · Compliance"
        title="Audit Log"
        description="An append-only record of every privileged action — role changes, credit grants, flag toggles, and template edits."
        action={
          <span className="eyebrow">{q.data ? `${q.data.length} entries` : "Loading…"}</span>
        }
      />

      <Reveal index={1}>
        <ListPanel
          title="Activity"
          icon={<ScrollIcon className="size-[18px]" />}
          isLoading={q.isLoading}
          loadingRows={6}
          isEmpty={!q.data?.length}
          emptyIcon={<ScrollIcon className="size-5" />}
          emptyLabel="No audit entries yet."
        >
          {q.data?.length ? (
            <ol className="relative flex flex-col">
              {q.data.map((a, i) => (
                  <li
                    key={a.id}
                    className="relative flex items-start gap-4 py-4 pl-6 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-[var(--hairline)]"
                  >
                    {/* timeline rail dot */}
                    <span
                      aria-hidden
                      className="absolute left-0 top-[1.55rem] size-2 -translate-x-1/2 rounded-full bg-[var(--color-brand)] shadow-[0_0_8px_var(--color-brand)]"
                    />
                    {i < q.data.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute left-0 top-[1.55rem] h-full w-px -translate-x-1/2 bg-[var(--hairline)]"
                      />
                    ) : null}
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-col">
                        <span className="font-mono text-sm text-[var(--color-fg)]">{a.action}</span>
                        {(a.targetType || a.targetId) && (
                          <span className="truncate text-xs text-[var(--color-fg-muted)]">
                            {a.targetType ?? ""}{" "}
                            {a.targetId ? (
                              <span className="font-mono text-[var(--color-fg-secondary)]">
                                {a.targetId}
                              </span>
                            ) : null}
                          </span>
                        )}
                      </div>
                      <time className="shrink-0 font-mono text-[11px] text-[var(--color-fg-muted)]">
                        {new Date(a.createdAt).toLocaleString()}
                      </time>
                    </div>
                  </li>
                ))}
            </ol>
          ) : null}
        </ListPanel>
      </Reveal>
    </div>
  );
}
