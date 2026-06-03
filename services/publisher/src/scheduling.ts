/**
 * Next-free-slot scheduling (PRD §11 `useNextFreeSlot`). Pure + deterministic:
 * given the user's already-booked times, return the next open slot on a fixed
 * cadence. Phase 2+ can layer analytics-driven "best time" suggestions on top.
 */
export interface NextSlotOptions {
  /** Earliest candidate (defaults to `now`). */
  from?: Date;
  /** Slot granularity in minutes (default 60). Two posts in the same slot collide. */
  slotMinutes?: number;
  /** Safety cap on how many slots to scan (default 14 days of hourly slots). */
  maxSlots?: number;
}

/** Round a timestamp up to the next slot boundary. */
function ceilToSlot(ms: number, slotMs: number): number {
  return Math.ceil(ms / slotMs) * slotMs;
}

export function computeNextFreeSlot(busy: Date[], opts: NextSlotOptions = {}): Date {
  const from = opts.from ?? new Date();
  const slotMs = (opts.slotMinutes ?? 60) * 60_000;
  const maxSlots = opts.maxSlots ?? 24 * 14;
  const busyMs = busy.map((d) => d.getTime());

  const start = ceilToSlot(from.getTime(), slotMs);
  for (let i = 0; i < maxSlots; i++) {
    const candidate = start + i * slotMs;
    const taken = busyMs.some((b) => Math.abs(b - candidate) < slotMs);
    if (!taken) return new Date(candidate);
  }
  // Fallback: just past the last scanned slot.
  return new Date(start + maxSlots * slotMs);
}
