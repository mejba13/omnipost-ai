"use client";
import { useMemo, useState } from "react";
import { Button, StatusPill, cn } from "@omnipost/ui";
import { CalendarRange, ChevronLeft, ChevronRight, CalendarClock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PageHeader, Panel, EmptyState, Skeleton } from "@/components/dashboard";

const TZ = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";

function startOfWeek(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - x.getDay()); // Sunday
  return x;
}
function sameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

export default function CalendarPage() {
  const utils = trpc.useUtils();
  const posts = trpc.posts.list.useQuery();
  const update = trpc.posts.update.useMutation({ onSuccess: () => utils.posts.list.invalidate() });
  const [weekOffset, setWeekOffset] = useState(0);
  const [dragId, setDragId] = useState<string | null>(null);

  const week = useMemo(() => {
    const base = startOfWeek(new Date());
    base.setDate(base.getDate() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return d;
    });
  }, [weekOffset]);

  const scheduled = (posts.data ?? []).filter(
    (p): p is typeof p & { scheduledTime: Date } =>
      p.status === "scheduled" && p.scheduledTime != null,
  );
  const inWeek = scheduled.filter((p) =>
    week.some((d) => sameDay(new Date(p.scheduledTime), d)),
  ).length;

  function onDrop(day: Date, e: React.DragEvent) {
    e.preventDefault();
    setDragId(null);
    const id = e.dataTransfer.getData("text/plain");
    const post = scheduled.find((p) => p.id === id);
    if (!post) return;
    const next = new Date(day);
    const old = new Date(post.scheduledTime);
    next.setHours(old.getHours(), old.getMinutes(), 0, 0);
    update.mutate({ id, scheduledTime: next });
  }

  const rangeLabel = `${week[0]!.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${week[6]!.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;

  return (
    <>
      <PageHeader
        kicker="Schedule"
        title="Calendar"
        description={
          <span className="inline-flex items-center gap-1.5">
            Drag posts to reschedule · timezone{" "}
            <span className="font-mono text-xs text-[var(--color-fg)]">{TZ}</span> (FR-08).
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-xs text-[var(--color-fg-muted)] sm:inline">
              {rangeLabel}
            </span>
            <div className="flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-elevated)] p-1">
              <button
                type="button"
                aria-label="Previous week"
                className="flex size-8 items-center justify-center rounded-[var(--radius-pill)] text-[var(--color-fg-secondary)] transition-colors hover:bg-[var(--color-subtle)] hover:text-[var(--color-fg)]"
                onClick={() => setWeekOffset((w) => w - 1)}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="rounded-[var(--radius-pill)] px-3 py-1 text-xs font-medium text-[var(--color-fg-secondary)] transition-colors hover:text-[var(--color-fg)]"
                onClick={() => setWeekOffset(0)}
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next week"
                className="flex size-8 items-center justify-center rounded-[var(--radius-pill)] text-[var(--color-fg-secondary)] transition-colors hover:bg-[var(--color-subtle)] hover:text-[var(--color-fg)]"
                onClick={() => setWeekOffset((w) => w + 1)}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        }
      />

      <div className="mb-5 inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-elevated)] px-3 py-1.5 text-sm">
        <CalendarClock className="size-4 text-[var(--color-brand)]" aria-hidden="true" />
        <span className="text-[var(--color-fg)]">{inWeek}</span>
        <span className="text-[var(--color-fg-muted)]">scheduled this week</span>
      </div>

      <Panel padded={false} className="overflow-x-auto">
        <div className="grid min-w-[760px] grid-cols-7">
          {week.map((day, idx) => {
            const dayPosts = scheduled.filter((p) => sameDay(new Date(p.scheduledTime), day));
            const isToday = sameDay(day, new Date());
            const dragOver = dragId !== null;
            return (
              <div
                key={day.toISOString()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => onDrop(day, e)}
                className={cn(
                  "flex min-h-[20rem] flex-col gap-2 border-[var(--color-border)] p-2.5",
                  idx < 6 && "border-r",
                  dragOver && "bg-[color-mix(in_srgb,var(--color-brand)_5%,transparent)]",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "font-mono text-[11px] uppercase tracking-wider",
                      isToday ? "text-[var(--color-brand)]" : "text-[var(--color-fg-muted)]",
                    )}
                  >
                    {day.toLocaleDateString(undefined, { weekday: "short" })}
                  </span>
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                      isToday
                        ? "bg-brand-gradient text-white"
                        : "text-[var(--color-fg-secondary)]",
                    )}
                  >
                    {day.getDate()}
                  </span>
                </div>

                {posts.isLoading ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  dayPosts.map((p) => {
                    const content = p.contentJson as { topic?: string };
                    return (
                      <div
                        key={p.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", p.id);
                          setDragId(p.id);
                        }}
                        onDragEnd={() => setDragId(null)}
                        className="ds-panel--interactive cursor-grab rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-subtle)] p-2.5 text-xs active:cursor-grabbing"
                      >
                        <div className="mb-1.5">
                          <StatusPill status="scheduled" />
                        </div>
                        <p className="line-clamp-2 text-[var(--color-fg-secondary)]">
                          {content.topic ?? "Untitled post"}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] text-[var(--color-fg-muted)]">
                          {new Date(p.scheduledTime).toLocaleTimeString(undefined, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      {!posts.isLoading && scheduled.length === 0 && (
        <Panel className="mt-5">
          <EmptyState
            icon={CalendarRange}
            title="Nothing scheduled yet"
            description="Generate a week of posts from the Agent screen, then schedule them here to see your calendar fill up."
            action={
              <Button size="sm" asChild>
                <a href="/">Open Agent</a>
              </Button>
            }
          />
        </Panel>
      )}
    </>
  );
}
