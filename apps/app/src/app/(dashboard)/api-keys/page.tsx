"use client";
import { useState } from "react";
import { Button, Input, Label } from "@omnipost/ui";
import { KeyRound, Copy, Check, AlertTriangle, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PageHeader, Panel, PanelLabel, EmptyState, Reveal, useToast } from "@/components/dashboard";

export default function ApiKeysPage() {
  const toast = useToast();
  const utils = trpc.useUtils();
  const list = trpc.apiKeys.list.useQuery();
  const [name, setName] = useState("");
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const create = trpc.apiKeys.create.useMutation({
    onSuccess: (res) => {
      setFreshKey(res.key);
      setCopied(false);
      setName("");
      utils.apiKeys.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });
  const revoke = trpc.apiKeys.revoke.useMutation({
    onSuccess: () => {
      utils.apiKeys.list.invalidate();
      toast.success("Key revoked.");
    },
    onError: (e) => toast.error(e.message),
  });

  async function copyKey() {
    if (!freshKey) return;
    await navigator.clipboard.writeText(freshKey);
    setCopied(true);
    toast.success("Key copied to clipboard.");
  }

  return (
    <>
      <PageHeader
        kicker="Developers"
        title="API & MCP Keys"
        description="Drive distribution from agents via the public REST API (FR-12). Keys are shown once."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Create */}
        <Reveal className="lg:sticky lg:top-24 lg:self-start">
          <Panel className="flex flex-col gap-4">
            <PanelLabel>Create a key</PanelLabel>
            <p className="-mt-1 text-sm text-[var(--color-fg-secondary)]">
              Stored hashed — copy it now, you won’t see it again.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="kn">Name</Label>
              <Input
                id="kn"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="n8n workflow"
              />
            </div>
            <Button onClick={() => create.mutate({ name })} disabled={!name || create.isPending}>
              <KeyRound className="size-4" aria-hidden="true" />
              {create.isPending ? "Creating…" : "Create key"}
            </Button>

            {freshKey && (
              <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--color-brand)_45%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-brand)_8%,var(--color-subtle))] p-3">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--color-brand)]">
                  <AlertTriangle className="size-3.5" aria-hidden="true" />
                  Copy now — shown once
                </p>
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--color-fg)]">
                    {freshKey}
                  </code>
                  <button
                    type="button"
                    onClick={copyKey}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-elevated)] px-2.5 py-1 text-xs text-[var(--color-fg-secondary)] transition-colors hover:text-[var(--color-fg)]"
                  >
                    {copied ? (
                      <Check className="size-3.5 text-[var(--color-success)]" aria-hidden="true" />
                    ) : (
                      <Copy className="size-3.5" aria-hidden="true" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            )}
          </Panel>
        </Reveal>

        {/* Keys list */}
        <Reveal delay={90}>
          <Panel padded={false} className="flex flex-col">
            <div className="border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <h2 className="font-display text-base font-semibold text-[var(--color-fg)]">
                Your keys
              </h2>
            </div>
            {list.data?.length ? (
              <ul className="divide-y divide-[var(--color-border)]">
                {list.data.map((k) => (
                  <li key={k.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] text-[var(--color-fg-muted)]">
                      <KeyRound className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--color-fg)]">{k.name}</p>
                      <p className="font-mono text-[11px] text-[var(--color-fg-muted)]">
                         omp_…{k.prefix} ·{" "}
                        {new Date(k.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => revoke.mutate({ id: k.id })}
                      disabled={revoke.isPending}
                      className="text-[var(--color-fg-muted)] hover:text-[var(--color-danger)]"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Revoke
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={KeyRound}
                title="No keys yet"
                description="Create your first API key to start driving OmniPost from agents, n8n, or the MCP server."
              />
            )}
          </Panel>
        </Reveal>
      </div>
    </>
  );
}
