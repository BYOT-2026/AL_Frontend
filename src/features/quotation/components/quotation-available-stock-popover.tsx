"use client";

import { ChevronDown, Store, Warehouse } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { InventoryFacility } from "@/features/inventory/model/inventory.types";
import type { QuotationAccessoryStockSection } from "@/features/quotation/model/quotation-accessory-stock-display";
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
}: {
  facilities: readonly InventoryFacility[];
  totalRaw: string;
  uom: string | null;
  showTotal?: boolean;
}) {
  return (
    <>
      <div className="text-muted-foreground mb-1.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-wide">
        <span>Location</span>
        <span>Available</span>
      </div>
      <div className="flex flex-col gap-2">
        {facilities.map((facility) => {
          const Icon = facilityKindIcon(facility.facilityKind);
          return (
            <div
              key={facility.facilityId}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Icon
                  className="text-muted-foreground size-3.5 shrink-0"
                  aria-hidden
                />
                <span className="truncate font-medium">
                  {facility.facilityName.trim() || facility.facilityKind}
                </span>
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {formatQuotationStockQtyWithUom(facility.onHand, uom)}
              </span>
            </div>
          );
        })}
        {facilities.length === 0 ? (
          <p className="text-muted-foreground text-xs">No facility stock</p>
        ) : null}
      </div>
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

export type QuotationAccessoryAvailableStockPopoverProps = {
  sections: readonly QuotationAccessoryStockSection[];
  totalDisplay: string;
  className?: string;
  disabled?: boolean;
};

export function QuotationAccessoryAvailableStockPopover({
  sections,
  totalDisplay,
  className,
  disabled = false,
}: QuotationAccessoryAvailableStockPopoverProps) {
  const triggerLabel = `Available stock across accessories ${totalDisplay}`;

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
        className="surface-portal max-h-80 w-72 overflow-y-auto p-3 shadow-xl"
        align="center"
      >
        <PopoverTitle className="mb-3 text-sm font-semibold">
          Available Stock
        </PopoverTitle>
        <div className="flex flex-col gap-4">
          {sections.map((section) => (
            <section key={section.catalogItemKey}>
              <h4 className="mb-2 truncate text-xs font-semibold">
                {section.label}
              </h4>
              <StockFacilityRows
                facilities={section.facilities}
                totalRaw={section.totalRaw}
                uom={section.uom}
              />
            </section>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export type QuotationAvailableStockPopoverProps = {
  totalDisplay: string;
  facilities: readonly InventoryFacility[];
  totalRaw: string;
  uom: string | null;
  className?: string;
  disabled?: boolean;
};

/** Facility-wise available stock from inventory API (popover on quotation lines). */
export function QuotationAvailableStockPopover({
  totalDisplay,
  facilities,
  totalRaw,
  uom,
  className,
  disabled = false,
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
        <ChevronDown
          className="size-3.5 shrink-0 opacity-80"
          aria-hidden
        />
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
        "text-sm font-semibold tabular-nums text-[var(--status-success-fg)] dark:text-[var(--status-success-fg-dark)]",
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