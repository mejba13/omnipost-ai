"use client";
import { Card, CardHeader, CardTitle, CardDescription } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function TemplatesPage() {
  const q = trpc.templates.list.useQuery();
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Templates</h1>
        <p className="text-[var(--color-fg-secondary)]">Proven structures to start from (FR-04).</p>
      </header>
      {q.isLoading && <p className="text-[var(--color-fg-muted)]">Loading…</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {q.data?.map((t) => (
          <Card key={t.id}>
            <CardHeader>
              <CardTitle>{t.name}</CardTitle>
              <CardDescription>
                {t.category}
                {t.vertical ? ` · ${t.vertical}` : ""}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
      {q.data?.length === 0 && (
        <p className="text-[var(--color-fg-muted)]">No templates yet — run the seed script.</p>
      )}
    </div>
  );
}
