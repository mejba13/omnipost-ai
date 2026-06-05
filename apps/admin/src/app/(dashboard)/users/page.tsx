"use client";
import { useState } from "react";
import { Button, Input } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";
import { PageHeader, Reveal, ListPanel, Select, UsersIcon } from "@/components/ui";

function initials(name: string | null, email: string) {
  const src = (name ?? email).trim();
  const parts = src.split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || email[0]!.toUpperCase();
}

export default function UsersPage() {
  const utils = trpc.useUtils();
  const q = trpc.admin.users.list.useQuery();
  const setRole = trpc.admin.users.setRole.useMutation({
    onSuccess: () => utils.admin.users.list.invalidate(),
  });
  const adjust = trpc.admin.users.adjustCredits.useMutation();
  const [grant, setGrant] = useState<Record<string, string>>({});

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        kicker="FR-13 · Accounts"
        title="Users"
        description="Manage roles, subscriptions, and credit grants. Every adjustment is appended to the credit ledger and the audit log."
        action={
          <span className="eyebrow">
            {q.data ? `${q.data.length} ${q.data.length === 1 ? "account" : "accounts"}` : "Loading…"}
          </span>
        }
      />

      <Reveal index={1}>
        <ListPanel
          title="Directory"
          icon={<UsersIcon className="size-[18px]" />}
          isLoading={q.isLoading}
          loadingRows={5}
          isEmpty={!q.data?.length}
          emptyIcon={<UsersIcon className="size-5" />}
          emptyLabel="No users yet."
        >
          {q.data?.length ? (
            <div className="flex flex-col divide-y divide-[var(--hairline)]">
              {q.data.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 transition-colors hover:bg-[color-mix(in_srgb,var(--color-subtle)_40%,transparent)]"
                >
                  <div className="flex min-w-52 items-center gap-3">
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--hairline)] bg-[var(--surface-2)] font-mono text-xs font-semibold text-[var(--color-fg-secondary)]"
                    >
                      {initials(u.name, u.email)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--color-fg)]">{u.email}</p>
                      <p className="truncate text-xs text-[var(--color-fg-muted)]">
                        {u.name ?? "—"} ·{" "}
                        <span className="font-mono text-[var(--color-fg-secondary)]">
                          {u.planId ?? "no plan"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <Select
                    value={u.role}
                    aria-label={`Role for ${u.email}`}
                    onChange={(e) =>
                      setRole.mutate({ userId: u.id, role: e.target.value as "user" | "admin" })
                    }
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </Select>

                  <div className="flex items-center gap-2">
                    <Input
                      className="h-9 w-28"
                      type="number"
                      placeholder="± credits"
                      aria-label={`Credit adjustment for ${u.email}`}
                      value={grant[u.id] ?? ""}
                      onChange={(e) => setGrant((g) => ({ ...g, [u.id]: e.target.value }))}
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={!grant[u.id] || adjust.isPending}
                      onClick={() =>
                        adjust.mutate(
                          { userId: u.id, delta: Number(grant[u.id]), reason: "admin.adjust" },
                          { onSuccess: () => setGrant((g) => ({ ...g, [u.id]: "" })) },
                        )
                      }
                    >
                      Grant
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </ListPanel>
      </Reveal>
    </div>
  );
}
