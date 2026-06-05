"use client";
import { useEffect, useRef, useState } from "react";

/*
 * Animate a number from 0 → target once, with an easeOutCubic curve. Returns
 * the target immediately when the value is null (loading) or the user prefers
 * reduced motion — so it degrades to a plain number with no flicker.
 */
export function useCountUp(target: number | null, durationMs = 900): number {
  const [value, setValue] = useState(target ?? 0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (target === null) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setValue(target);
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [target, durationMs]);

  return target === null ? 0 : value;
}
