import type { ReactNode } from "react";
import { Panel, PanelHeader } from "./surface";
import { EmptyState, RowSkeleton } from "./empty-state";

/*
 * The shared "p-0 Panel → bordered header → padded body" list scaffold used by
 * every admin list page, with the loading→empty→data triad baked in. Pages
 * pass title/icon + their row markup; the skeleton and empty states are
 * rendered here so the three-state logic lives in one place.
 */
export function ListPanel({
  title,
  description,
  icon,
  isLoading,
  loadingRows = 4,
  isEmpty,
  emptyIcon,
  emptyLabel,
  children,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  isLoading?: boolean;
  loadingRows?: number;
  isEmpty?: boolean;
  emptyIcon?: ReactNode;
  emptyLabel?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Panel className="p-0">
      <div className="border-b border-[var(--hairline)] px-6 py-4">
        <PanelHeader title={title} description={description} icon={icon} />
      </div>
      <div className="px-6">
        {isLoading ? (
          <div className="py-2">
            <RowSkeleton rows={loadingRows} />
          </div>
        ) : isEmpty ? (
          <EmptyState icon={emptyIcon}>{emptyLabel}</EmptyState>
        ) : (
          children
        )}
      </div>
    </Panel>
  );
}
