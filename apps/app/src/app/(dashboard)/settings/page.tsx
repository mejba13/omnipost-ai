"use client";
import { useEffect, useState } from "react";
import { Button, Input, Label } from "@omnipost/ui";
import { UserRound, Mail, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PageHeader, Panel, PanelLabel, Reveal, Skeleton, useToast } from "@/components/dashboard";

export default function SettingsPage() {
  const toast = useToast();
  const me = trpc.users.me.useQuery();
  const utils = trpc.useUtils();
  const update = trpc.users.updateProfile.useMutation({
    onSuccess: () => {
      utils.users.me.invalidate();
      toast.success("Profile saved.");
    },
    onError: (e) => toast.error(e.message),
  });
  const [name, setName] = useState("");

  useEffect(() => {
    if (me.data?.name) setName(me.data.name);
  }, [me.data?.name]);

  const initials = (me.data?.name?.trim()?.[0] ?? me.data?.email?.[0] ?? "U").toUpperCase();
  const dirty = name.trim().length > 0 && name !== (me.data?.name ?? "");

  return (
    <>
      <PageHeader kicker="Profile" title="Settings" description="Manage your account profile." />

      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <Reveal>
          <Panel className="flex flex-col gap-5">
            <PanelLabel>Profile</PanelLabel>

            <div className="flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-full bg-brand-gradient text-xl font-semibold text-white">
                {me.isLoading ? "" : initials}
              </span>
              <div className="flex flex-col">
                <span className="font-display text-lg font-semibold text-[var(--color-fg)]">
                  {me.isLoading ? <Skeleton className="h-5 w-32" /> : (me.data?.name ?? "Your account")}
                </span>
                <span className="text-sm text-[var(--color-fg-muted)]">{me.data?.email}</span>
              </div>
            </div>

            <div className="h-px bg-[var(--color-border)]" />

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Display name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="flex justify-end">
              <Button onClick={() => update.mutate({ name })} disabled={update.isPending || !dirty}>
                <UserRound className="size-4" aria-hidden="true" />
                {update.isPending ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </Panel>
        </Reveal>

        <Reveal delay={80}>
          <Panel className="flex flex-col gap-4">
            <PanelLabel>Account</PanelLabel>
            <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)]/40 px-3.5 py-3">
              <Mail className="size-4 text-[var(--color-fg-muted)]" aria-hidden="true" />
              <div className="flex flex-1 flex-col">
                <span className="text-xs text-[var(--color-fg-muted)]">Email</span>
                <span className="text-sm text-[var(--color-fg)]">{me.data?.email ?? "—"}</span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[var(--color-fg-muted)]">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Verified
              </span>
            </div>
          </Panel>
        </Reveal>
      </div>
    </>
  );
}
