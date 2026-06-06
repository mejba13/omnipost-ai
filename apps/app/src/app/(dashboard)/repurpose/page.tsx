"use client";
import { useMemo, useState } from "react";
import { Button, Label, Textarea, PlatformChip, type Platform } from "@omnipost/ui";
import { Repeat2, Recycle, Copy, Check } from "lucide-react";
import { trpc } from "@/lib/trpc";
import {
  PageHeader,
  Panel,
  PanelLabel,
  EmptyState,
  Reveal,
  SegmentedPlatforms,
  useToast,
} from "@/components/dashboard";

const LAUNCH: Platform[] = ["twitter", "linkedin", "instagram", "threads"];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 py-1 text-xs text-[var(--color-fg-secondary)] transition-colors hover:border-[color-mix(in_srgb,var(--color-brand)_45%,var(--color-border))] hover:text-[var(--color-fg)]"
    >
      {copied ? (
        <Check className="size-3.5 text-[var(--color-success)]" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function RepurposePage() {
  const toast = useToast();
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["twitter", "linkedin"]);
  const [drafts, setDrafts] = useState<Record<string, { text: string }>>({});

  const createSource = trpc.sources.create.useMutation();
  const generate = trpc.agent.generate.useMutation({
    onSuccess: (r) => {
      setDrafts(r.drafts as Record<string, { text: string }>);
      toast.success("Repurposed — saved as a draft post.");
    },
    onError: (e) => toast.error(e.message),
  });
  const platforms = useMemo(() => Object.keys(drafts) as Platform[], [drafts]);

  function toggle(p: Platform) {
    setSelected((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  }
  async function run() {
    await createSource.mutateAsync({ type: "text", rawRef: "pasted-text", extractedText: text });
    generate.mutate({ topic: text.slice(0, 400), platforms: selected });
  }

  return (
    <>
      <PageHeader
        kicker="Recycle"
        title="Repurpose"
        description="Turn an article, transcript, or note into posts for every channel (FR-06)."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <Reveal className="lg:sticky lg:top-24 lg:self-start">
          <Panel className="flex flex-col gap-5">
            <PanelLabel>Source</PanelLabel>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="src">Source text</Label>
              <Textarea
                id="src"
                className="min-h-48"
                placeholder="Paste a transcript, article, or notes…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <p className="text-xs text-[var(--color-fg-muted)]">
                {Array.from(text).length.toLocaleString()} characters
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Channels</Label>
              <SegmentedPlatforms options={LAUNCH} selected={selected} onToggle={toggle} />
            </div>
            <Button
              size="lg"
              onClick={run}
              disabled={text.trim().length < 10 || selected.length === 0 || generate.isPending}
            >
              <Repeat2 className="size-4" aria-hidden="true" />
              {generate.isPending ? "Repurposing…" : "Repurpose to all channels"}
            </Button>
          </Panel>
        </Reveal>

        <div className="flex flex-col gap-5">
          {platforms.length === 0 ? (
            <Reveal delay={120}>
              <Panel className="flex min-h-[18rem] items-center justify-center">
                <EmptyState
                  icon={Recycle}
                  title="Variants will appear here"
                  description="Paste your long-form content and we'll reshape it into native posts for each channel — ready to copy or refine."
                />
              </Panel>
            </Reveal>
          ) : (
            platforms.map((p, i) => (
              <Reveal key={p} delay={i * 60}>
                <Panel className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <PlatformChip platform={p} />
                    <CopyButton text={drafts[p]?.text ?? ""} />
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-fg-secondary)]">
                    {drafts[p]?.text}
                  </p>
                </Panel>
              </Reveal>
            ))
          )}

          {platforms.length > 0 && (
            <p className="text-sm text-[var(--color-fg-muted)]">
              Saved as a draft post — refine and schedule it from the Agent screen.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
