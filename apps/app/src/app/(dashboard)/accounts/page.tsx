"use client";
import { useState } from "react";
import { Button, Input, Label, PlatformChip, type Platform } from "@omnipost/ui";
import { Plug, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PageHeader, Panel, PanelLabel, EmptyState, Reveal, useToast } from "@/components/dashboard";

const LAUNCH: Platform[] = ["twitter", "linkedin", "instagram", "threads"];

export default function AccountsPage() {
  const toast = useToast();
  const utils = trpc.useUtils();
  const list = trpc.accounts.list.useQuery();
  const [platform, setPlatform] = useState<Platform>("twitter");
  const [externalId, setExternalId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [accessToken, setAccessToken] = useState("");

  const connect = trpc.accounts.connect.useMutation({
    onSuccess: () => {
      utils.accounts.list.invalidate();
      setExternalId("");
      setDisplayName("");
      setAccessToken("");
      toast.success("Account connected.");
    },
    onError: (e) => toast.error(e.message),
  });
  const disconnect = trpc.accounts.disconnect.useMutation({
    onSuccess: () => {
      utils.accounts.list.invalidate();
      toast.success("Account disconnected.");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader
        kicker="Channels"
        title="Connected Accounts"
        description="OAuth tokens are encrypted at rest (FR-02). Live platform OAuth lands in Phase 3."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        {/* Connected list */}
        <div className="flex flex-col gap-4">
          {list.data?.length ? (
            list.data.map((a, i) => {
              const ok = a.status === "active";
              return (
                <Reveal key={a.id} delay={i * 60}>
                  <Panel interactive className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <PlatformChip platform={a.platform} />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-[var(--color-fg)]">
                          {a.displayName ?? a.externalId}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs">
                          {ok ? (
                            <CheckCircle2 className="size-3 text-[var(--color-success)]" aria-hidden="true" />
                          ) : (
                            <AlertCircle className="size-3 text-[var(--color-warning)]" aria-hidden="true" />
                          )}
                          <span
                            className={
                              ok
                                ? "text-[var(--color-success)]"
                                : "text-[var(--color-warning)]"
                            }
                          >
                            {a.status}
                          </span>
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => disconnect.mutate({ id: a.id })}
                      disabled={disconnect.isPending}
                    >
                      Disconnect
                    </Button>
                  </Panel>
                </Reveal>
              );
            })
          ) : (
            <Panel>
              <EmptyState
                icon={Plug}
                title="No accounts connected"
                description="Connect a channel on the right to start scheduling posts to it."
              />
            </Panel>
          )}
        </div>

        {/* Connect form */}
        <Reveal delay={80} className="lg:sticky lg:top-24 lg:self-start">
          <Panel className="flex flex-col gap-4">
            <PanelLabel>Connect an account</PanelLabel>
            <p className="-mt-1 text-sm text-[var(--color-fg-secondary)]">
              Manual connect for development. The Phase 3 OAuth callback uses this same mutation.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="platform">Platform</Label>
              <select
                id="platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="h-10 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] px-3 text-sm text-[var(--color-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
              >
                {LAUNCH.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ext">Account handle / ID</Label>
              <Input id="ext" value={externalId} onChange={(e) => setExternalId(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dn">Display name (optional)</Label>
              <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tok">Access token</Label>
              <Input
                id="tok"
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
              />
            </div>
            <Button
              onClick={() =>
                connect.mutate({
                  platform,
                  externalId,
                  displayName: displayName || undefined,
                  accessToken,
                })
              }
              disabled={!externalId || !accessToken || connect.isPending}
            >
              <Plug className="size-4" aria-hidden="true" />
              {connect.isPending ? "Connecting…" : "Connect"}
            </Button>
            <p className="inline-flex items-center gap-1.5 text-xs text-[var(--color-fg-muted)]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Tokens are AES-256-GCM encrypted at rest.
            </p>
          </Panel>
        </Reveal>
      </div>
    </>
  );
}
