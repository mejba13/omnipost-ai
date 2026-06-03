"use client";
import { useState } from "react";
import { Button, Card, CardHeader, CardTitle, Input } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function FeatureFlagsPage() {
  const utils = trpc.useUtils();
  const q = trpc.admin.featureFlags.list.useQuery();
  const set = trpc.admin.featureFlags.set.useMutation({
    onSuccess: () => utils.admin.featureFlags.list.invalidate(),
  });
  const [key, setKey] = useState("");

  return (
    <div className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Feature Flags</h1>
        <p className="text-[var(--color-fg-secondary)]">Toggle platform features (FR-13).</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Create / update a flag</CardTitle>
        </CardHeader>
        <div className="flex items-end gap-3">
          <Input value={key} onChange={(e) => setKey(e.target.value)} placeholder="flag.key" />
          <Button onClick={() => set.mutate({ key, enabled: true })} disabled={!key}>
            Enable
          </Button>
        </div>
      </Card>

      <Card>
        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {q.data?.length ? (
            q.data.map((f) => (
              <div key={f.id} className="flex items-center justify-between py-2 text-sm">
                <span className="font-mono text-[var(--color-fg)]">{f.key}</span>
                <Button
                  size="sm"
                  variant={f.enabled ? "primary" : "secondary"}
                  onClick={() => set.mutate({ key: f.key, enabled: !f.enabled })}
                >
                  {f.enabled ? "Enabled" : "Disabled"}
                </Button>
              </div>
            ))
          ) : (
            <p className="py-2 text-sm text-[var(--color-fg-muted)]">No flags yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
