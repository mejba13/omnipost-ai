"use client";
import { useEffect, useState } from "react";
import { Button, Card, CardHeader, CardTitle, Input, Label } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function SettingsPage() {
  const me = trpc.users.me.useQuery();
  const utils = trpc.useUtils();
  const update = trpc.users.updateProfile.useMutation({
    onSuccess: () => utils.users.me.invalidate(),
  });
  const [name, setName] = useState("");

  useEffect(() => {
    if (me.data?.name) setName(me.data.name);
  }, [me.data?.name]);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Settings</h1>
        <p className="text-[var(--color-fg-secondary)]">Your profile.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Email</Label>
            <Input value={me.data?.email ?? ""} disabled readOnly />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <Button
            onClick={() => update.mutate({ name })}
            disabled={update.isPending || name.trim().length === 0}
          >
            {update.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
