import * as React from "react";
import { cn } from "@omnipost/ui";

/*
 * Styled native <select> — keeps full keyboard/native behavior, adds the warm
 * chevron + focus ring from globals.css `.field-select`.
 */
export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "field-select h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--surface-2)] px-3 text-sm text-[var(--color-fg)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]",
        "transition-colors hover:border-[color-mix(in_srgb,var(--color-brand)_45%,var(--color-border))]",
        className,
      )}
      {...props}
    />
  ),
);
Select.displayName = "Select";
