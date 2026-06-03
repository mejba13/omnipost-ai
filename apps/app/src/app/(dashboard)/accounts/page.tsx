"use client";
import { useState } from "react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
  Label,
  PlatformChip,
  type Platform,
} from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

const LAUNCH: Platform[] = ["twitter", "linkedin", "instagram", "threads"];

export default function AccountsPage() {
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
    },
  });
  const disconnect = trpc.accounts.disconnect.useMutation({
    onSuccess: () => utils.accounts.list.invalidate(),
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">
          Connected Accounts
        </h1>
        <p className="text-[var(--color-fg-secondary)]">
          OAuth tokens are encrypted at rest (FR-02). Live platform OAuth lands in Phase 3.
        </p>
      </header>

      <Card>
        <div className="flex flex-col gap-2">
          {list.data?.length ? (
            list.data.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between border-b border-[var(--color-border)] py-2 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <PlatformChip platform={a.platform} />
                  <span className="text-sm text-[var(--color-fg-secondary)]">
                    {a.displayName ?? a.externalId}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => disconnect.mutate({ id: a.id })}
                  disabled={disconnect.isPending}
                >
                  Disconnect
                </Button>
              </div>
            ))
          ) : (
            <p className="text-sm text-[var(--color-fg-muted)]">No accounts connected yet.</p>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Connect an account</CardTitle>
          <CardDescription>
            Manual connect for development. The Phase 3 OAuth callback uses this same mutation.
          </CardDescription>
        </CardHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="platform">Platform</Label>
            <select
              id="platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] px-3 text-sm text-[var(--color-fg)]"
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
            {connect.isPending ? "Connecting…" : "Connect"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
