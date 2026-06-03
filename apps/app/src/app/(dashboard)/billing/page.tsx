"use client";
import { Card, CardHeader, CardTitle, CardDescription } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function BillingPage() {
  const balance = trpc.credits.balance.useQuery();
  const ledger = trpc.credits.ledger.useQuery();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">
          Billing &amp; Credits
        </h1>
        <p className="text-[var(--color-fg-secondary)]">
          Credits meter generation only — writing is unlimited (PRD §15).
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Credit balance</CardTitle>
          <CardDescription>Stripe subscriptions land in Phase 4.</CardDescription>
        </CardHeader>
        <p className="font-display text-4xl font-bold text-brand-gradient">
          {balance.data?.balance ?? 0}
        </p>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ledger</CardTitle>
          <CardDescription>Append-only history (FR-11).</CardDescription>
        </CardHeader>
        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {ledger.data?.length ? (
            ledger.data.map((e) => (
              <div key={e.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-[var(--color-fg-secondary)]">{e.reason}</span>
                <span
                  className={
                    e.delta >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-fg)]"
                  }
                >
                  {e.delta >= 0 ? "+" : ""}
                  {e.delta} → {e.balance}
                </span>
              </div>
            ))
          ) : (
            <p className="py-2 text-sm text-[var(--color-fg-muted)]">No credit activity yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
