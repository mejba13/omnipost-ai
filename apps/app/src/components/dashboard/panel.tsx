import * as React from "react";
import { cn } from "@omnipost/ui/lib/utils";

export interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Adds hover-lift + brand border (use for clickable / linked panels). */
  interactive?: boolean;
  /** Inner padding. `false` for flush content (tables, calendars). */
  padded?: boolean;
}

/** Bento-style surface: faint brand top-sheen, optional hover lift. */
export const Panel = React.forwardRef<HTMLDivElement, PanelProps>(
  ({ className, interactive, padded = true, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "ds-panel",
        interactive && "ds-panel--interactive",
        padded && "p-5 sm:p-6",
        className,
      )}
      {...props}
    />
  ),
);
Panel.displayName = "Panel";

/** Small monospace label + optional accent — section eyebrows inside panels. */
export function PanelLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("ds-kicker mb-3", className)}>{children}</p>;
}
