"use client";
import { Button } from "@omnipost/ui";
import { Sparkles, ArrowUpRight, ArrowDownRight, Receipt, Plus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PageHeader, Panel, PanelLabel, EmptyState, Reveal, Skeleton } from "@/components/dashboard";
import { useCountUp } from "@/lib/use-count-up";

function Balance({ value }: { value: number }) {
  const n = useCountUp(value);
  return <span className="ds-metric-value text-brand-gradient tabular-nums">{n.toLocaleString()}</span>;
}

export default function BillingPage() {
  const balance = trpc.credits.balance.useQuery();
  const ledger = trpc.credits.ledger.useQuery();

  return (
    <>
      <PageHeader
        kicker="Credits"
        title="Billing & Credits"
        description="Credits meter generation only — writing is unlimited (PRD §15)."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        {/* Balance hero */}
        <Reveal>
          <Panel className="relative flex h-full flex-col gap-5 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-brand)_30%,transparent),transparent_70%)] blur-xl"
            />
            <div className="flex items-center justify-between">
              <PanelLabel className="mb-0">Credit balance</PanelLabel>
              <Sparkles className="size-5 text-[var(--color-brand)]" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-2">
              {balance.isLoading ? (
                <Skeleton className="h-10 w-28" />
              ) : (
                <Balance value={balance.data?.balance ?? 0} />
              )}
              <span className="text-sm text-[var(--color-fg-muted)]">credits</span>
            </div>
            <p className="text-sm text-[var(--color-fg-secondary)]">
              Spent on image, video &amp; voice generation. Writing never costs credits.
            </p>
            <Button className="mt-auto self-start" asChild>
              <a href="https://omnipost.io/pricing" target="_blank" rel="noopener noreferrer">
                <Plus className="size-4" aria-hidden="true" />
                Top up credits
              </a>
            </Button>
          </Panel>
        </Reveal>

        {/* Ledger */}
        <Reveal delay={90}>
          <Panel padded={false} className="flex flex-col">
            <div className="flex items-center gap-2 border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <Receipt className="size-4 text-[var(--color-fg-muted)]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-[var(--color-fg)]">Ledger</h2>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-fg-muted)]">
                Append-only · FR-11
              </span>
            </div>

            {ledger.isLoading ? (
              <div className="flex flex-col gap-3 p-5 sm:p-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-9 w-full" />
                ))}
              </div>
            ) : ledger.data?.length ? (
              <ul className="divide-y divide-[var(--color-border)]">
                {ledger.data.map((e) => {
                  const positive = e.delta >= 0;
                  return (
                    <li
                      key={e.id}
                      className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-[color-mix(in_srgb,var(--color-subtle)_40%,transparent)] sm:px-6"
                    >
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full border ${
                          positive
                            ? "border-[var(--color-success)]/30 text-[var(--color-success)]"
                            : "border-[var(--color-border)] text-[var(--color-fg-muted)]"
                        }`}
                      >
                        {positive ? (
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        ) : (
                          <ArrowDownRight className="size-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-[var(--color-fg)]">{e.reason}</p>
                        <p className="font-mono text-[11px] text-[var(--color-fg-muted)]">
                          {new Date(e.createdAt).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-sm font-semibold tabular-nums ${
                            positive ? "text-[var(--color-success)]" : "text-[var(--color-fg)]"
                          }`}
                        >
                          {positive ? "+" : ""}
                          {e.delta}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--color-fg-muted)]">
                          → {e.balance}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={Receipt}
                title="No credit activity yet"
                description="Generation events and top-ups will show up here as an append-only history."
              />
            )}
          </Panel>
        </Reveal>
      </div>
    </>
  );
}
