"use client";
import { useState } from "react";
import { Button, Card, Input } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function UsersPage() {
  const utils = trpc.useUtils();
  const q = trpc.admin.users.list.useQuery();
  const setRole = trpc.admin.users.setRole.useMutation({
    onSuccess: () => utils.admin.users.list.invalidate(),
  });
  const adjust = trpc.admin.users.adjustCredits.useMutation();
  const [grant, setGrant] = useState<Record<string, string>>({});

  return (
    <div className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Users</h1>
        <p className="text-[var(--color-fg-secondary)]">
          Roles, subscriptions &amp; credits (FR-13).
        </p>
      </header>
      <Card>
        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {q.data?.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-48">
                <p className="text-sm text-[var(--color-fg)]">{u.email}</p>
                <p className="text-xs text-[var(--color-fg-muted)]">
                  {u.name} · {u.planId ?? "no plan"}
                </p>
              </div>
              <select
                value={u.role}
                onChange={(e) =>
                  setRole.mutate({ userId: u.id, role: e.target.value as "user" | "admin" })
                }
                className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] px-2 text-sm text-[var(--color-fg)]"
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
              <div className="flex items-center gap-2">
                <Input
                  className="h-9 w-24"
                  type="number"
                  placeholder="± credits"
                  value={grant[u.id] ?? ""}
                  onChange={(e) => setGrant((g) => ({ ...g, [u.id]: e.target.value }))}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!grant[u.id] || adjust.isPending}
                  onClick={() =>
                    adjust.mutate({
                      userId: u.id,
                      delta: Number(grant[u.id]),
                      reason: "admin.adjust",
                    })
                  }
                >
                  Grant
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
