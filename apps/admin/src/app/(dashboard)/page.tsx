"use client";
import { Card, CardHeader, CardTitle } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

const KPIS = [
  { key: "users", label: "Users" },
  { key: "posts", label: "Posts" },
  { key: "published", label: "Published targets" },
  { key: "failed", label: "Failed targets" },
  { key: "activeSubscriptions", label: "Active subscriptions" },
] as const;

export default function OverviewPage() {
  const q = trpc.admin.overview.useQuery();
  return (
    <div className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Overview</h1>
        <p className="text-[var(--color-fg-secondary)]">Platform KPIs (FR-13).</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {KPIS.map((k) => (
          <Card key={k.key}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-[var(--color-fg-secondary)]">
                {k.label}
              </CardTitle>
            </CardHeader>
            <p className="font-display text-4xl font-bold text-brand-gradient">
              {q.data ? q.data[k.key] : "—"}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
