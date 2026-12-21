"use client";

import { Button } from "@/components/ui/button";
import {
  hasNextListPage,
  nextListPageOffset,
  previousListPageOffset,
} from "@/lib/list-pagination";

export type ListBrowsePaginationProps = {
  offset: number;
  limit: number;
  total: number;
  /** Rendered row count on this page (defaults to inferring full page). */
  itemCount: number;
  isLoading?: boolean;
  onPageChange?: (nextOffset: number) => void;
  /** When set, shows "Page X of Y" between buttons (enquiries list). */
  showPageNumbers?: boolean;
};

export function ListBrowsePagination({
  offset,
  limit,
  total,
  itemCount,
  isLoading = false,
  onPageChange,
  showPageNumbers = false,
}: ListBrowsePaginationProps) {
  const canPrev = offset > 0;
  const canNext = hasNextListPage(offset, itemCount, total);

  if (!canPrev && !canNext) {
    return null;
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isLoading || !canPrev}
        onClick={() => onPageChange?.(previousListPageOffset(offset, limit))}
      >
        Previous
      </Button>
      {showPageNumbers && total > limit ? (
        <span className="text-muted-foreground text-sm">
          Page {Math.floor(offset / limit) + 1} of{" "}
          {Math.max(1, Math.ceil(total / limit))}
        </span>
      ) : null}
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isLoading || !canNext}
        onClick={() =>
          onPageChange?.(nextListPageOffset(offset, itemCount, limit))
        }
      >
        Next
      </Button>
    </div>
  );
}