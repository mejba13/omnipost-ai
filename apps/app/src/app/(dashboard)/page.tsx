"use client";
import { useMemo, useState } from "react";
import { Button, Label, Textarea, type Platform } from "@omnipost/ui";
import { PLATFORM_RULES } from "@omnipost/api/validation";
import { Sparkles, CalendarClock, Plug, Wand2, Save, Send } from "lucide-react";
import { trpc } from "@/lib/trpc";
import {
  PageHeader,
  Panel,
  PanelLabel,
  Metric,
  EmptyState,
  Reveal,
  SegmentedPlatforms,
  useToast,
} from "@/components/dashboard";

const LAUNCH: Platform[] = ["twitter", "linkedin", "instagram", "threads"];
type DraftMap = Record<string, { text: string; mediaUrls: string[] }>;

export default function AgentPage() {
  const toast = useToast();
  const [topic, setTopic] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["twitter", "linkedin"]);
  const [postId, setPostId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftMap>({});
  const [accountIds, setAccountIds] = useState<string[]>([]);
  const [when, setWhen] = useState("");

  const accounts = trpc.accounts.list.useQuery();
  const balance = trpc.credits.balance.useQuery();
  const posts = trpc.posts.list.useQuery();

  const generate = trpc.agent.generate.useMutation({
    onSuccess: (res) => {
      setPostId(res.post.id);
      setDrafts(res.drafts as DraftMap);
      toast.success("Drafts generated — refine them on the right.");
    },
    onError: (e) => toast.error(e.message),
  });
  const updatePost = trpc.posts.update.useMutation({
    onSuccess: () => toast.success("Draft saved."),
    onError: (e) => toast.error(e.message),
  });
  const schedule = trpc.posts.schedule.useMutation({
    onSuccess: () => toast.success("Scheduled — the publisher worker will execute it."),
    onError: (e) => toast.error(e.message),
  });

  const platforms = useMemo(() => Object.keys(drafts) as Platform[], [drafts]);
  const scheduledCount = (posts.data ?? []).filter((p) => p.status === "scheduled").length;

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
    <>
      <PageHeader
        kicker="Compose"
        title="Agent"
        description="One topic → a week of platform-optimized posts (FR-03)."
      />

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Reveal delay={0}>
          <Metric
            label="Credits"
            value={balance.data?.balance ?? 0}
            icon={Sparkles}
            loading={balance.isLoading}
            hint="Generation only — writing is free"
          />
        </Reveal>
        <Reveal delay={70}>
          <Metric
            label="Scheduled"
            value={scheduledCount}
            icon={CalendarClock}
            loading={posts.isLoading}
            hint="Posts queued to publish"
          />
        </Reveal>
        <Reveal delay={140}>
          <Metric
            label="Channels"
            value={accounts.data?.length ?? 0}
            icon={Plug}
            loading={accounts.isLoading}
            hint="Connected accounts"
          />
        </Reveal>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Compose */}
        <Reveal delay={120} className="lg:sticky lg:top-24 lg:self-start">
          <Panel className="flex flex-col gap-5">
            <PanelLabel>Brief</PanelLabel>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="topic">Topic</Label>
              <Textarea
                id="topic"
                className="min-h-32"
                placeholder="e.g. how solopreneurs build distribution in 2026"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Platforms</Label>
              <SegmentedPlatforms options={LAUNCH} selected={selected} onToggle={toggle} />
            </div>
            <Button
              size="lg"
              disabled={topic.trim().length < 3 || selected.length === 0 || generate.isPending}
              onClick={() => generate.mutate({ topic, platforms: selected })}
            >
              <Wand2 className="size-4" aria-hidden="true" />
              {generate.isPending ? "Generating…" : "Generate drafts"}
            </Button>
          </Panel>
        </Reveal>

        {/* Output */}
        <div className="flex flex-col gap-5">
          {platforms.length === 0 ? (
            <Reveal delay={180}>
              <Panel className="min-h-[18rem] flex items-center justify-center">
                <EmptyState
                  icon={Wand2}
                  title="Your drafts will appear here"
                  description="Write a topic, pick your channels, and generate a week of platform-tailored posts in one pass."
                />
              </Panel>
            </Reveal>
          ) : (
            platforms.map((p, i) => {
              const rules = PLATFORM_RULES[p];
              const count = Array.from(drafts[p]?.text ?? "").length;
              const over = count > rules.maxChars;
              return (
                <Reveal key={p} delay={i * 60}>
                  <Panel className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <SegmentedPlatforms options={[p]} selected={[p]} onToggle={() => {}} />
                      <span
                        className={
                          over
                            ? "font-mono text-xs text-[var(--color-danger)]"
                            : "font-mono text-xs text-[var(--color-fg-muted)]"
                        }
                      >
                        {count}/{rules.maxChars}
                      </span>
                    </div>
                    <Textarea
                      className="min-h-28"
                      value={drafts[p]?.text ?? ""}
                      onChange={(e) =>
                        setDrafts((d) => ({
                          ...d,
                          [p]: { text: e.target.value, mediaUrls: d[p]?.mediaUrls ?? [] },
                        }))
                      }
                    />
                  </Panel>
                </Reveal>
              );
            })
          )}

          {postId && (
            <Reveal>
              <Panel className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <PanelLabel className="mb-0">Schedule</PanelLabel>
                  <Button variant="secondary" size="sm" onClick={saveDraft} disabled={updatePost.isPending}>
                    <Save className="size-3.5" aria-hidden="true" />
                    Save draft
                  </Button>
                </div>
                <p className="text-sm text-[var(--color-fg-secondary)]">
                  Pick connected accounts and a time (FR-08/09).
                </p>
                <div className="flex flex-col gap-2">
                  {accounts.data?.length ? (
                    accounts.data.map((a) => {
                      const checked = accountIds.includes(a.id);
                      return (
                        <label
                          key={a.id}
                          className="flex cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)]/40 px-3 py-2.5 text-sm transition-colors hover:border-[color-mix(in_srgb,var(--color-brand)_40%,var(--color-border))]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setAccountIds((ids) =>
                                e.target.checked ? [...ids, a.id] : ids.filter((x) => x !== a.id),
                              )
                            }
                            className="size-4 accent-[var(--color-brand)]"
                          />
                          <SegmentedPlatforms options={[a.platform]} selected={[a.platform]} onToggle={() => {}} />
                          <span className="text-[var(--color-fg-secondary)]">
                            {a.displayName ?? a.externalId}
                          </span>
                        </label>
                      );
                    })
                  ) : (
                    <p className="text-sm text-[var(--color-fg-muted)]">
                      No connected accounts yet — add one under Accounts.
                    </p>
                  )}
                </div>
                <input
                  type="datetime-local"
                  value={when}
                  onChange={(e) => setWhen(e.target.value)}
                  className="h-10 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] px-3 text-sm text-[var(--color-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
                />
                <Button onClick={doSchedule} disabled={!when || accountIds.length === 0 || schedule.isPending}>
                  <Send className="size-4" aria-hidden="true" />
                  {schedule.isPending ? "Scheduling…" : "Schedule post"}
                </Button>
              </Panel>
            </Reveal>
          )}
        </div>
      </div>
    </>
  );
}
