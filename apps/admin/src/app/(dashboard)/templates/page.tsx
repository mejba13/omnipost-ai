"use client";
import { useState } from "react";
import { Button, Input, Label } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";
import {
  PageHeader,
  Reveal,
  Panel,
  PanelHeader,
  ListPanel,
  LayersIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/ui";

export default function TemplatesCmsPage() {
  const utils = trpc.useUtils();
  const q = trpc.templates.list.useQuery();
  const create = trpc.admin.templates.create.useMutation({
    onSuccess: () => utils.templates.list.invalidate(),
  });
  const remove = trpc.admin.templates.remove.useMutation({
    onSuccess: () => utils.templates.list.invalidate(),
  });
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");

  function submit() {
    create.mutate(
      { name, category },
      {
        onSuccess: () => {
          setName("");
          setCategory("");
        },
      },
    );
  }

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        kicker="FR-04 / FR-13 · Content"
        title="Templates"
        description="Curate the proven-template library that powers one-click content generation across the customer dashboard."
        action={
          <span className="eyebrow">{q.data ? `${q.data.length} templates` : "Loading…"}</span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Reveal index={1}>
          <Panel className="lg:sticky lg:top-8">
            <PanelHeader
              title="New template"
              description="Add a reusable post structure."
              icon={<PlusIcon className="size-[18px]" />}
            />
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="n">Name</Label>
                <Input
                  id="n"
                  placeholder="e.g. Launch announcement"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="c">Category</Label>
                <Input
                  id="c"
                  placeholder="e.g. Product"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
              <Button
                className="mt-1 w-full justify-center gap-2"
                onClick={submit}
                disabled={!name || !category || create.isPending}
              >
                <PlusIcon className="size-4" />
                {create.isPending ? "Creating…" : "Create template"}
              </Button>
            </div>
          </Panel>
        </Reveal>

        <Reveal index={2}>
          <ListPanel
            title="Library"
            description="Live templates available to customers."
            icon={<LayersIcon className="size-[18px]" />}
            isLoading={q.isLoading}
            isEmpty={!q.data?.length}
            emptyIcon={<LayersIcon className="size-5" />}
            emptyLabel="No templates yet — create your first one."
          >
            {q.data?.length ? (
              <div className="flex flex-col divide-y divide-[var(--hairline)]">
                {q.data.map((t) => (
                    <div
                      key={t.id}
                      className="group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-[color-mix(in_srgb,var(--color-subtle)_40%,transparent)]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface-2)] text-[var(--color-brand)]">
                          <LayersIcon className="size-4" />
                        </span>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-[var(--color-fg)]">{t.name}</span>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-fg-muted)]">
                            {t.category}
                          </span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1.5 text-[var(--color-fg-muted)] hover:text-[var(--color-danger)]"
                        onClick={() => remove.mutate({ id: t.id })}
                      >
                        <TrashIcon className="size-4" />
                        Delete
                      </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </ListPanel>
        </Reveal>
      </div>
    </div>
  );
}
