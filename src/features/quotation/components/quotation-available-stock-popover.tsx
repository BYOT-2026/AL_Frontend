"use client";

import {
  buildFacilityBreakdown,
  type FacilityBreakdownDirectory,
} from "@/lib/inventory/facility-breakdown";
import { ChevronDown, Store, Warehouse } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { InventoryFacility } from "@/features/inventory/model/inventory.types";
import { formatQuotationStockQtyWithUom } from "@/features/quotation/model/quotation-catalog-hints";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { statusBadgeClass } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

/** Saved-badge success tokens; larger than header compact badge for table tap target. */
const QUOTATION_AVAILABLE_STOCK_PILL_CLASS = cn(
  statusBadgeClass("Saved", { tone: "success" }),
  "h-7 min-h-7 gap-1 px-3 py-1 text-sm font-semibold leading-none"
);

function facilityKindIcon(kind: string): LucideIcon {
  if (kind === "store") return Store;
  return Warehouse;
}

function StockFacilityRows({
  facilities,
  totalRaw,
  uom,
  showTotal = true,
  directory,
}: {
  facilities: readonly InventoryFacility[];
  totalRaw: string;
  uom: string | null;
  showTotal?: boolean;
  directory?: FacilityBreakdownDirectory;
}) {
  const rows = buildFacilityBreakdown(
    directory?.locations ?? [],
    facilities.map((facility) => ({
      id: facility.facilityId,
      name: facility.facilityName,
      kind: facility.facilityKind === "store" ? "store" : "warehouse",
      quantity: facility.onHand,
    }))
  );
  return (
    <>
      <div className="text-muted-foreground mb-1.5 flex items-center justify-between text-[11px] font-medium tracking-wide uppercase">
        <span>Location</span>
        <span>Available</span>
      </div>
      <div className="flex flex-col gap-2">
        {rows.map((facility) => {
          const Icon = facilityKindIcon(facility.kind ?? "warehouse");
          return (
            <div
              key={facility.id}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Icon
                  className="text-muted-foreground size-3.5 shrink-0"
                  aria-hidden
                />
                <span className="truncate font-medium">{facility.name}</span>
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {facility.quantity !== null
                  ? formatQuotationStockQtyWithUom(facility.quantity, uom)
                  : ""}
              </span>
            </div>
          );
        })}
        {rows.length === 0 && directory?.status !== "loading" ? (
          <p className="text-muted-foreground text-xs">No facility stock</p>
        ) : null}
      </div>
      {directory?.status === "loading" && (
        <p className="text-muted-foreground text-xs">Loading facilities…</p>
      )}
      {directory?.status === "unavailable" && (
        <p className="text-muted-foreground text-xs">
          Full facility list unavailable.
        </p>
      )}
      {showTotal ? (
        <div className="border-border/50 mt-2 flex items-center justify-between border-t pt-2 text-xs font-semibold">
          <span>Total Available</span>
          <span className="tabular-nums">
            {formatQuotationStockQtyWithUom(totalRaw, uom)}
          </span>
        </div>
      ) : null}
    </>
  );
}

export type QuotationAvailableStockPopoverProps = {
  totalDisplay: string;
  facilities: readonly InventoryFacility[];
  totalRaw: string;
  uom: string | null;
  className?: string;
  disabled?: boolean;
  directory?: FacilityBreakdownDirectory;
};

/** Facility-wise available stock from inventory API (popover on quotation lines). */
export function QuotationAvailableStockPopover({
  totalDisplay,
  facilities,
  totalRaw,
  uom,
  className,
  disabled = false,
  directory,
}: QuotationAvailableStockPopoverProps) {
  const triggerLabel = `Available stock ${totalDisplay}`;

  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            type="button"
            aria-label={triggerLabel}
            disabled={disabled}
            className={cn(
              QUOTATION_AVAILABLE_STOCK_PILL_CLASS,
              "inline-flex cursor-pointer items-center tabular-nums transition-opacity hover:opacity-90",
              disabled && "pointer-events-none opacity-50",
              className
            )}
          />
        }
      >
        <span aria-hidden="true">{totalDisplay}</span>
        <ChevronDown className="size-3.5 shrink-0 opacity-80" aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        className="surface-portal w-60 p-3 shadow-xl"
        align="center"
      >
        <PopoverTitle className="mb-2 text-sm font-semibold">
          Available Stock
        </PopoverTitle>
        <StockFacilityRows
          facilities={facilities}
          totalRaw={totalRaw}
          uom={uom}
          directory={directory}
        />
      </PopoverContent>
    </Popover>
  );
}

/** Plain total when breakdown is unavailable (temp item, no inventory row). */
export function QuotationAvailableStockTotal({
  totalDisplay,
  className,
}: {
  totalDisplay: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-sm font-semibold text-[var(--status-success-fg)] tabular-nums dark:text-[var(--status-success-fg-dark)]",
        className
      )}
    >
      {totalDisplay}
    </span>
  );
}

/** Numeric total for trigger when stock exists but display string is empty. */
export function quotationAvailableStockTotalDisplay(
  stockOnHand: string,
  breakdownTotal: string | undefined
): string {
  const fromRow = stockOnHand.trim();
  if (fromRow) return fromRow;
  if (breakdownTotal !== undefined) {
    return formatInventoryQtyForDisplay(breakdownTotal);
  }
  return "—";
}
