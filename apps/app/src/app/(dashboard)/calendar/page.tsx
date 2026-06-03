"use client";
import { useMemo, useState } from "react";
import { Button, StatusPill, cn } from "@omnipost/ui";
import { trpc } from "@/lib/trpc";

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

  function onDrop(day: Date, e: React.DragEvent) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    const post = scheduled.find((p) => p.id === id);
    if (!post) return;
    const next = new Date(day);
    const old = new Date(post.scheduledTime);
    next.setHours(old.getHours(), old.getMinutes(), 0, 0);
    update.mutate({ id, scheduledTime: next });
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--color-fg)]">Calendar</h1>
          <p className="text-[var(--color-fg-secondary)]">
            Drag posts to reschedule · timezone {TZ} (FR-08).
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setWeekOffset((w) => w - 1)}>
            ← Prev
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setWeekOffset(0)}>
            Today
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setWeekOffset((w) => w + 1)}>
            Next →
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-7 gap-2">
        {week.map((day) => {
          const dayPosts = scheduled.filter((p) => sameDay(new Date(p.scheduledTime), day));
          const isToday = sameDay(day, new Date());
          return (
            <div
              key={day.toISOString()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(day, e)}
              className={cn(
                "min-h-48 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-elevated)] p-2",
                isToday && "ring-1 ring-[var(--color-brand)]",
              )}
            >
              <div className="mb-2 text-xs text-[var(--color-fg-muted)]">
                {day.toLocaleDateString(undefined, { weekday: "short", day: "numeric" })}
              </div>
              <div className="flex flex-col gap-2">
                {dayPosts.map((p) => {
                  const content = p.contentJson as { topic?: string };
                  return (
                    <div
                      key={p.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", p.id)}
                      className="cursor-grab rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-subtle)] p-2 text-xs active:cursor-grabbing"
                    >
                      <div className="mb-1">
                        <StatusPill status="scheduled" />
                      </div>
                      <p className="line-clamp-2 text-[var(--color-fg-secondary)]">
                        {content.topic ?? "Untitled post"}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-[var(--color-fg-muted)]">
                        {new Date(p.scheduledTime).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {scheduled.length === 0 && (
        <p className="text-sm text-[var(--color-fg-muted)]">
          No scheduled posts yet — generate and schedule one from the Agent screen.
        </p>
      )}
    </div>
  );
}
