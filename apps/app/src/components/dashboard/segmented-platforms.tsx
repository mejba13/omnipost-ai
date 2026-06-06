import { PLATFORMS, type Platform } from "@omnipost/ui";
import { Check } from "lucide-react";

/**
 * Multi-select platform toggles styled as brand chips. Selected chips get a
 * filled brand state + check; color is paired with the label + check so it is
 * never the sole signal (PRD §13.8).
 */
export function SegmentedPlatforms({
  options,
  selected,
  onToggle,
}: {
  options: Platform[];
  selected: Platform[];
  onToggle: (p: Platform) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((p) => {
        const on = selected.includes(p);
        const meta = PLATFORMS[p];
        return (
          <button
            key={p}
            type="button"
            className="ds-chip"
            aria-pressed={on}
            onClick={() => onToggle(p)}
          >
            {on ? (
              <Check className="size-3" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full"
                style={{ backgroundColor: meta.accent }}
              />
            )}
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
