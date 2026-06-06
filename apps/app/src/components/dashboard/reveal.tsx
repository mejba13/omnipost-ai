"use client";
import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/**
 * Staggered entrance wrapper. Renders with `data-reveal`; flips to `.is-visible`
 * just after mount so the CSS transition (app-shell.css) plays. `delay` (ms)
 * staggers siblings. All motion is disabled under `prefers-reduced-motion`.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className,
}: {
  children: ReactNode;
  delay?: number;
  as?: ElementType;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal=""
      className={visible ? `is-visible ${className ?? ""}` : className}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
