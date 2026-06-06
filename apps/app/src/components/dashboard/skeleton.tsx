import { cn } from "@omnipost/ui/lib/utils";

/** Shimmering placeholder block. Compose several to mirror a loading layout. */
export function Skeleton({ className }: { className?: string }) {
  return <span className={cn("ds-skeleton block", className)} aria-hidden="true" />;
}

/** Convenience: a panel-shaped skeleton stack for list/grid loading states. */
export function SkeletonPanel({ lines = 3 }: { lines?: number }) {
  return (
    <div className="ds-panel flex flex-col gap-3 p-5 sm:p-6">
      <Skeleton className="h-4 w-1/3" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn("h-3", i === lines - 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}
