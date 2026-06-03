"use client";
import { useMemo, useState } from "react";
import {
  Button,
  Card,
  CardHeader,
  Label,
  PlatformChip,
  Textarea,
  type Platform,
} from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

const LAUNCH: Platform[] = ["twitter", "linkedin", "instagram", "threads"];

export default function RepurposePage() {
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["twitter", "linkedin"]);
  const [drafts, setDrafts] = useState<Record<string, { text: string }>>({});

  const createSource = trpc.sources.create.useMutation();
  const generate = trpc.agent.generate.useMutation({
    onSuccess: (r) => setDrafts(r.drafts as Record<string, { text: string }>),
  });
  const platforms = useMemo(() => Object.keys(drafts) as Platform[], [drafts]);

  async function run() {
    await createSource.mutateAsync({ type: "text", rawRef: "pasted-text", extractedText: text });
    generate.mutate({ topic: text.slice(0, 400), platforms: selected });
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Repurpose</h1>
        <p className="text-[var(--color-fg-secondary)]">
          Turn an article, transcript, or note into posts for every channel (FR-06).
        </p>
      </header>

      <Card>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="src">Source text</Label>
            <Textarea
              id="src"
              className="min-h-40"
              placeholder="Paste a transcript, article, or notes…"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {LAUNCH.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() =>
                  setSelected((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]))
                }
                aria-pressed={selected.includes(p)}
                className={
                  selected.includes(p)
                    ? "rounded-[var(--radius-pill)] ring-2 ring-[var(--color-brand)]"
                    : "rounded-[var(--radius-pill)] opacity-60"
                }
              >
                <PlatformChip platform={p} />
              </button>
            ))}
          </div>
          <Button
            onClick={run}
            disabled={text.trim().length < 10 || selected.length === 0 || generate.isPending}
          >
            {generate.isPending ? "Repurposing…" : "Repurpose to all channels"}
          </Button>
        </div>
      </Card>

      {platforms.map((p) => (
        <Card key={p}>
          <CardHeader>
            <PlatformChip platform={p} />
          </CardHeader>
          <p className="whitespace-pre-wrap text-sm text-[var(--color-fg-secondary)]">
            {drafts[p]?.text}
          </p>
        </Card>
      ))}

      {platforms.length > 0 && (
        <p className="text-sm text-[var(--color-fg-muted)]">
          Saved as a draft post — refine and schedule it from the Agent screen.
        </p>
      )}
    </div>
  );
}
