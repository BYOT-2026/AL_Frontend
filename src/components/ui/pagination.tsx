"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  pageCount,
  onPageChange,
  className,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  const safeCount = Math.max(1, pageCount);
  const safePage = Math.min(Math.max(1, page), safeCount);

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-end gap-1", className)}
    >
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Previous page"
        disabled={safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
      >
        <ChevronLeftIcon />
      </Button>
      <span className="text-muted-foreground px-2 font-mono text-xs tabular-nums">
        {safePage} / {safeCount}
      </span>
      {safeCount > 3 ? (
        <MoreHorizontalIcon
          className="text-muted-foreground size-4"
          aria-hidden
        />
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Next page"
        disabled={safePage >= safeCount}
        onClick={() => onPageChange(safePage + 1)}
      >
        <ChevronRightIcon />
      </Button>
    </nav>
  );
}
