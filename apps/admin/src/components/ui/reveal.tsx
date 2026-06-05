import type { CSSProperties, ReactNode } from "react";
import { cn } from "@omnipost/ui";

/*
 * CSS-only staggered entrance. Pass an `index` and the component spaces each
 * child's animation-delay; the actual motion (and its reduced-motion opt-out)
 * lives in globals.css `.reveal`. No JS, no animation library.
 */
export function Reveal({
  children,
  index = 0,
  step = 70,
  className,
  as: Tag = "div",
  style,
}: {
  children: ReactNode;
  index?: number;
  step?: number;
  className?: string;
  as?: "div" | "header";
  style?: CSSProperties;
}) {
  return (
    <Tag
      className={cn("reveal", className)}
      style={{ ["--reveal-delay" as string]: `${index * step}ms`, ...style }}
    >
      {children}
    </Tag>
  );
}
