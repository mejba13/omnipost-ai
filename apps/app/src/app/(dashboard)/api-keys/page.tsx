"use client";
import { useState } from "react";
import { Button, Card, CardHeader, CardTitle, CardDescription, Input, Label } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function ApiKeysPage() {
  const utils = trpc.useUtils();
  const list = trpc.apiKeys.list.useQuery();
  const [name, setName] = useState("");
  const [freshKey, setFreshKey] = useState<string | null>(null);

  const create = trpc.apiKeys.create.useMutation({
    onSuccess: (res) => {
      setFreshKey(res.key);
      setName("");
      utils.apiKeys.list.invalidate();
    },
  });
  const revoke = trpc.apiKeys.revoke.useMutation({
    onSuccess: () => utils.apiKeys.list.invalidate(),
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">
          API &amp; MCP Keys
        </h1>
        <p className="text-[var(--color-fg-secondary)]">
          Drive distribution from agents via the public REST API (FR-12). Keys are shown once.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Create a key</CardTitle>
          <CardDescription>Stored hashed — copy it now, you won’t see it again.</CardDescription>
        </CardHeader>
        <div className="flex items-end gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="kn">Name</Label>
            <Input
              id="kn"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="n8n workflow"
            />
          </div>
          <Button onClick={() => create.mutate({ name })} disabled={!name || create.isPending}>
            Create
          </Button>
        </div>
        {freshKey && (
          <p className="mt-4 break-all rounded-[var(--radius-md)] bg-[var(--color-subtle)] p-3 font-mono text-xs text-[var(--color-success)]">
            {freshKey}
          </p>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your keys</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-2">
          {list.data?.length ? (
            list.data.map((k) => (
              <div
                key={k.id}
                className="flex items-center justify-between border-b border-[var(--color-border)] py-2 last:border-0 text-sm"
              >
                <span className="text-[var(--color-fg)]">{k.name}</span>
                <span className="font-mono text-[var(--color-fg-muted)]">…{k.prefix}</span>
                <Button variant="ghost" size="sm" onClick={() => revoke.mutate({ id: k.id })}>
                  Revoke
                </Button>
              </div>
            ))
          ) : (
            <p className="text-sm text-[var(--color-fg-muted)]">No keys yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
