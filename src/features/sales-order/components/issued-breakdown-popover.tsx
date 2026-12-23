"use client";

import { ChevronDown } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { STATUS_TONE } from "@/lib/status-styles";
import { cn } from "@/lib/utils";
import type { SalesCartIssuedBreakdown } from "@/features/sales-order/model/sales-cart-issued-breakdown";

export function IssuedBreakdownPopover({
  value,
  breakdown,
  returnsReady,
  returnsFailed = false,
}: {
  value: string;
  breakdown: SalesCartIssuedBreakdown;
  returnsReady: boolean;
  returnsFailed?: boolean;
}) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Net Issued: ${value}. View facility breakdown`}
        className={cn(
          "focus-visible:ring-ring inline-flex min-h-6 items-center gap-1 text-xs whitespace-nowrap tabular-nums focus-visible:ring-2",
          STATUS_TONE.info
        )}
      >
        {formatInventoryQtyForDisplay(value)}
        <ChevronDown className="size-3" />
      </PopoverTrigger>
      <PopoverContent className="w-72" align="center">
        <p className="text-xs font-semibold">Issued Breakdown</p>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-x-3 gap-y-1 text-xs">
          <span className="text-muted-foreground">Facility</span>
          <span className="text-muted-foreground text-right">Out</span>
          <span className="text-muted-foreground text-right">Ret</span>
          <span className="text-muted-foreground text-right">Net</span>
          {returnsFailed ? (
            <p className="text-muted-foreground col-span-4">
              Returned quantities unavailable.
            </p>
          ) : !returnsReady ? (
            <p className="text-muted-foreground col-span-4">Loading returns…</p>
          ) : (
            <>
              {breakdown.rows.map((facility) => (
                <div key={facility.id} className="contents tabular-nums">
                  <span
                    className="truncate whitespace-nowrap"
                    title={facility.name}
                  >
                    {facility.name}
                  </span>
                  <span className="text-right">
                    {formatInventoryQtyForDisplay(facility.out)}
                  </span>
                  <span className="text-right">
                    {formatInventoryQtyForDisplay(facility.returned)}
                  </span>
                  <span className="text-right font-medium">
                    {formatInventoryQtyForDisplay(facility.net)}
                  </span>
                </div>
              ))}
              <span className="col-span-4 border-t" />
              <span className="pt-0.5 font-semibold">Total</span>
              <span className="pt-0.5 text-right font-semibold tabular-nums">
                {formatInventoryQtyForDisplay(breakdown.out)}
              </span>
              <span className="pt-0.5 text-right font-semibold tabular-nums">
                {formatInventoryQtyForDisplay(breakdown.returned)}
              </span>
              <span className="pt-0.5 text-right font-semibold tabular-nums">
                {formatInventoryQtyForDisplay(breakdown.net)}
              </span>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
