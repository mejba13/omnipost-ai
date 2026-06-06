"use client";
import { useMemo, useState } from "react";
import { Button } from "@omnipost/ui";
import { LayoutTemplate, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PageHeader, Panel, EmptyState, Reveal, SkeletonPanel } from "@/components/dashboard";

export default function TemplatesPage() {
  const q = trpc.templates.list.useQuery();
  const [category, setCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const set = new Set<string>();
    q.data?.forEach((t) => t.category && set.add(t.category));
    return ["All", ...Array.from(set).sort()];
  }, [q.data]);

  const filtered = (q.data ?? []).filter((t) => category === "All" || t.category === category);

  return (
    <>
      <PageHeader
        kicker="Library"
        title="Templates"
        description="Proven structures to start from (FR-04)."
      />

      {categories.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className="ds-chip"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {q.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonPanel key={i} lines={2} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Panel>
          <EmptyState
            icon={LayoutTemplate}
            title="No templates yet"
            description="Seeded templates will show up here. Run the seed script to populate the starter library."
          />
        </Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t, i) => (
            <Reveal key={t.id} delay={i * 50}>
              <Panel interactive className="group flex h-full flex-col gap-3">
                <span className="flex size-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] text-[var(--color-brand)]">
                  <LayoutTemplate className="size-4" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-lg font-semibold text-[var(--color-fg)]">
                    {t.name}
                  </h3>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-fg-muted)]">
                    {t.category}
                    {t.vertical ? ` · ${t.vertical}` : ""}
                  </p>
                </div>
                <Button variant="ghost" size="sm" className="mt-auto self-start px-0 text-[var(--color-brand)]" asChild>
                  <a href="/">
                    Use template
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                </Button>
              </Panel>
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
