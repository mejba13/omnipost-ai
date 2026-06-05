"use client";
import { useState } from "react";
import { Button, Input } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";
import { PageHeader, Reveal, Panel, PanelHeader, ListPanel, FlagIcon, PlusIcon } from "@/components/ui";

export default function FeatureFlagsPage() {
  const utils = trpc.useUtils();
  const q = trpc.admin.featureFlags.list.useQuery();
  const set = trpc.admin.featureFlags.set.useMutation({
    onSuccess: () => utils.admin.featureFlags.list.invalidate(),
  });
  const [key, setKey] = useState("");

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        kicker="FR-13 · Rollout"
        title="Feature Flags"
        description="Gate platform capabilities behind toggles for staged rollouts and kill-switches. Every change is recorded in the audit log."
        action={<span className="eyebrow">{q.data ? `${q.data.length} flags` : "Loading…"}</span>}
      />

      <Reveal index={1}>
        <Panel>
          <PanelHeader
            title="Create or update a flag"
            description="Enabling a new key creates it; toggling an existing one updates it."
            icon={<PlusIcon className="size-[18px]" />}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              className="font-mono"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="flag.key"
              aria-label="Feature flag key"
            />
            <Button
              className="gap-2 sm:w-auto"
              onClick={() => set.mutate({ key, enabled: true }, { onSuccess: () => setKey("") })}
              disabled={!key || set.isPending}
            >
              <PlusIcon className="size-4" />
              Enable
            </Button>
          </div>
        </Panel>
      </Reveal>

      <Reveal index={2}>
        <ListPanel
          title="Active flags"
          icon={<FlagIcon className="size-[18px]" />}
          isLoading={q.isLoading}
          isEmpty={!q.data?.length}
          emptyIcon={<FlagIcon className="size-5" />}
          emptyLabel="No flags yet."
        >
          {q.data?.length ? (
            <div className="flex flex-col divide-y divide-[var(--hairline)]">
              {q.data.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className={`size-2 rounded-full ${
                          f.enabled
                            ? "bg-[var(--color-success)] shadow-[0_0_10px_var(--color-success)]"
                            : "bg-[var(--color-fg-muted)]"
                        }`}
                      />
                      <span className="font-mono text-sm text-[var(--color-fg)]">{f.key}</span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={f.enabled}
                      aria-label={`Toggle ${f.key}`}
                      disabled={set.isPending}
                      onClick={() => set.mutate({ key: f.key, enabled: !f.enabled })}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-[var(--duration-standard)] ease-[var(--ease-entrance)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)] disabled:opacity-50 ${
                        f.enabled
                          ? "justify-end border-transparent bg-brand-gradient"
                          : "justify-start border-[var(--color-border)] bg-[var(--color-subtle)]"
                      }`}
                    >
                      <span className="mx-0.5 size-4 rounded-full bg-white shadow-sm" />
                    </button>
                  </div>
              ))}
            </div>
          ) : null}
        </ListPanel>
      </Reveal>
    </div>
  );
}
