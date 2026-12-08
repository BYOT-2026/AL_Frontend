"use client";

import { ChevronDown } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

/** Presentation-only quantity breakdown cell extracted from V8 buying queue. */
export function QueueQtyBreakdownCell({
  requiredQty,
  orderQty,
  allocatedQty,
  reservedQty,
  pendingQty,
}: {
  requiredQty: number;
  orderQty: number;
  allocatedQty: number;
  reservedQty: number;
  pendingQty: number;
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={`Pending quantity ${pendingQty}`}
            className="hover:bg-foreground/5 inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-[var(--qty-pending-fg)] tabular-nums dark:text-[var(--qty-pending-fg-dark)] dark:hover:bg-white/10"
          />
        }
      >
        <span aria-hidden="true">{pendingQty}</span>
        <ChevronDown
          className="text-muted-foreground h-3 w-3"
          aria-hidden="true"
        />
      </PopoverTrigger>
      <PopoverContent className="surface-portal w-56 p-3 shadow-xl" align="end">
        <PopoverTitle className="mb-2 text-xs font-semibold">
          Quantity Breakdown
        </PopoverTitle>
        <div className="flex flex-col gap-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Shortage Qty</span>
            <span className="font-medium tabular-nums">{requiredQty}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Requested Qty</span>
            <span className="font-medium tabular-nums">{orderQty}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Allocated Qty</span>
            <span className="font-medium text-[var(--qty-allocated-fg)] tabular-nums dark:text-[var(--qty-allocated-fg-dark)]">
              {allocatedQty}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Draft Reserved Qty</span>
            <span className="font-medium text-[var(--qty-pending-fg)] tabular-nums dark:text-[var(--qty-pending-fg-dark)]">
              {reservedQty}
            </span>
          </div>
          <div className="border-border/50 flex items-center justify-between border-t pt-1.5">
            <span className="font-medium">Pending Qty</span>
            <span className="font-semibold text-[var(--qty-pending-fg)] tabular-nums dark:text-[var(--qty-pending-fg-dark)]">
              {pendingQty}
            </span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
