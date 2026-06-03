"use client";
import { useState } from "react";
import { Button, Card, CardHeader, CardTitle, Input, Label } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

export default function TemplatesCmsPage() {
  const utils = trpc.useUtils();
  const q = trpc.templates.list.useQuery();
  const create = trpc.admin.templates.create.useMutation({
    onSuccess: () => utils.templates.list.invalidate(),
  });
  const remove = trpc.admin.templates.remove.useMutation({
    onSuccess: () => utils.templates.list.invalidate(),
  });
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");

  return (
    <div className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Templates CMS</h1>
        <p className="text-[var(--color-fg-secondary)]">Manage the template library (FR-04/13).</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>New template</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="n">Name</Label>
            <Input id="n" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="c">Category</Label>
            <Input id="c" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <Button
            onClick={() => create.mutate({ name, category })}
            disabled={!name || !category || create.isPending}
          >
            Create
          </Button>
        </div>
      </Card>

      <Card>
        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {q.data?.map((t) => (
            <div key={t.id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-[var(--color-fg)]">{t.name}</span>
              <span className="text-xs text-[var(--color-fg-muted)]">{t.category}</span>
              <Button size="sm" variant="ghost" onClick={() => remove.mutate({ id: t.id })}>
                Delete
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
