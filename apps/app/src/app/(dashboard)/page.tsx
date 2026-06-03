"use client";
import { useMemo, useState } from "react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Label,
  PlatformChip,
  Textarea,
  type Platform,
} from "@omnipost/ui";
import { PLATFORM_RULES } from "@omnipost/api/validation";
import { trpc } from "@/lib/trpc";

const LAUNCH: Platform[] = ["twitter", "linkedin", "instagram", "threads"];
type DraftMap = Record<string, { text: string; mediaUrls: string[] }>;

export default function AgentPage() {
  const [topic, setTopic] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["twitter", "linkedin"]);
  const [postId, setPostId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftMap>({});
  const [accountIds, setAccountIds] = useState<string[]>([]);
  const [when, setWhen] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const accounts = trpc.accounts.list.useQuery();
  const generate = trpc.agent.generate.useMutation({
    onSuccess: (res) => {
      setPostId(res.post.id);
      setDrafts(res.drafts as DraftMap);
      setNotice(null);
    },
  });
  const updatePost = trpc.posts.update.useMutation({ onSuccess: () => setNotice("Draft saved.") });
  const schedule = trpc.posts.schedule.useMutation({
    onSuccess: () => setNotice("Scheduled. The publisher worker will execute it."),
    onError: (e) => setNotice(e.message),
  });

  const platforms = useMemo(() => Object.keys(drafts) as Platform[], [drafts]);

  function toggle(p: Platform) {
    setSelected((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  }
  function saveDraft() {
    if (!postId) return;
    updatePost.mutate({ id: postId, content: { topic, perPlatform: drafts } });
  }
  function doSchedule() {
    if (!postId || !when || accountIds.length === 0) return;
    schedule.mutate({ id: postId, scheduledTime: new Date(when), accountIds });
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Agent</h1>
        <p className="text-[var(--color-fg-secondary)]">
          One topic → a week of platform-optimized posts (FR-03).
        </p>
      </header>

      <Card>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="topic">Topic</Label>
            <Textarea
              id="topic"
              placeholder="e.g. how solopreneurs build distribution in 2026"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Platforms</Label>
            <div className="flex flex-wrap gap-2">
              {LAUNCH.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => toggle(p)}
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
          </div>
          <Button
            disabled={topic.trim().length < 3 || selected.length === 0 || generate.isPending}
            onClick={() => generate.mutate({ topic, platforms: selected })}
          >
            {generate.isPending ? "Generating…" : "Generate drafts"}
          </Button>
        </div>
      </Card>

      {notice && (
        <p role="status" className="text-sm text-[var(--color-fg-secondary)]">
          {notice}
        </p>
      )}

      {platforms.map((p) => {
        const rules = PLATFORM_RULES[p];
        const count = Array.from(drafts[p]?.text ?? "").length;
        const over = count > rules.maxChars;
        return (
          <Card key={p}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <PlatformChip platform={p} />
                <span
                  className={
                    over
                      ? "text-xs text-[var(--color-danger)]"
                      : "text-xs text-[var(--color-fg-muted)]"
                  }
                >
                  {count}/{rules.maxChars}
                </span>
              </div>
            </CardHeader>
            <Textarea
              value={drafts[p]?.text ?? ""}
              onChange={(e) =>
                setDrafts((d) => ({
                  ...d,
                  [p]: { text: e.target.value, mediaUrls: d[p]?.mediaUrls ?? [] },
                }))
              }
            />
          </Card>
        );
      })}

      {postId && (
        <Card>
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
            <CardDescription>Pick connected accounts and a time (FR-08/09).</CardDescription>
          </CardHeader>
          <div className="flex flex-col gap-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={saveDraft}
              disabled={updatePost.isPending}
            >
              Save draft
            </Button>
            <div className="flex flex-col gap-2">
              {accounts.data?.length ? (
                accounts.data.map((a) => (
                  <label key={a.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={accountIds.includes(a.id)}
                      onChange={(e) =>
                        setAccountIds((ids) =>
                          e.target.checked ? [...ids, a.id] : ids.filter((x) => x !== a.id),
                        )
                      }
                    />
                    <PlatformChip platform={a.platform} />
                    <span className="text-[var(--color-fg-secondary)]">
                      {a.displayName ?? a.externalId}
                    </span>
                  </label>
                ))
              ) : (
                <p className="text-sm text-[var(--color-fg-muted)]">
                  No connected accounts yet — add one under Connected Accounts.
                </p>
              )}
            </div>
            <input
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] px-3 text-sm text-[var(--color-fg)]"
            />
            <Button
              onClick={doSchedule}
              disabled={!when || accountIds.length === 0 || schedule.isPending}
            >
              {schedule.isPending ? "Scheduling…" : "Schedule post"}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
