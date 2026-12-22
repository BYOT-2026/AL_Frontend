"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { StatusBadge } from "@/components/ui/status-badge";
import { purchaseQtyColumnLabels } from "@/features/purchase-list/model/purchase-list-qty-columns";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { isZeroInventoryQty } from "@/lib/inventory/inventory-qty-math";
import { buyingPurchaseOrderDetailRoute } from "@/lib/routes/master-routes";
import { cn } from "@/lib/utils";

function inventoryQtyIsPositive(qty: string | null | undefined): boolean {
  if (qty == null || qty.trim() === "") return false;
  return !isZeroInventoryQty(qty.trim());
}

const QTY_TRIGGER_CLASS =
  "hover:bg-foreground/5 mx-auto inline-flex items-center justify-center gap-1 rounded px-1.5 py-0.5 text-xs tabular-nums transition-colors dark:hover:bg-white/10";

/** Editable tab — shortage popover (reference: Outstanding SO − available stock). */
export function PurchaseListShortageQtyCell({
  row,
}: {
  row: Pick<
    PurchaseListItem,
  | "requiredQty"
    | "outstandingSoQty"
    | "availableStock"
  >;
}) {
  const shortageDisplay = formatInventoryQtyForDisplay(row.requiredQty);
  const shortagePositive = inventoryQtyIsPositive(row.requiredQty);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={`${purchaseQtyColumnLabels.shortage} ${shortageDisplay}`}
            className={cn(
              QTY_TRIGGER_CLASS,
              "font-semibold",
              shortagePositive
                ? "text-[var(--qty-pending-fg)] dark:text-[var(--qty-pending-fg-dark)]"
                : "text-muted-foreground"
            )}
          />
        }
      >
        <span aria-hidden="true">{shortageDisplay}</span>
        <ChevronDown
          className="text-muted-foreground h-3 w-3 shrink-0"
          aria-hidden="true"
        />
      </PopoverTrigger>
      <PopoverContent
        className="surface-portal w-60 p-3 shadow-xl"
        align="end"
      >
        <PopoverTitle className="mb-2 text-xs font-semibold">
          {`${purchaseQtyColumnLabels.shortage} calculation`}
        </PopoverTitle>
        <div className="flex flex-col gap-1.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Outstanding SO qty</span>
            <span className="font-medium tabular-nums">
              {formatInventoryQtyForDisplay(row.outstandingSoQty)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Available stock</span>
            <span className="font-medium tabular-nums">
              {formatInventoryQtyForDisplay(row.availableStock)}
            </span>
          </div>
          <div className="border-border/50 flex items-center justify-between gap-3 border-t pt-1.5 font-semibold">
            <span>{purchaseQtyColumnLabels.shortage}</span>
            <span className="tabular-nums">{shortageDisplay}</span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Submitted tab — allocated popover (reference: PO links when breakdown exists). */
export function PurchaseListAllocatedQtyCell({ row }: { row: PurchaseListItem }) {
  const allocatedDisplay = formatInventoryQtyForDisplay(row.allocatedQty);
  const allocations = row.poAllocations;
  const hasPoRows = allocations.length > 0;
  const allocatedPositive = inventoryQtyIsPositive(row.allocatedQty);

  if (!allocatedPositive && !hasPoRows) {
    return (
      <span className="text-muted-foreground inline-block tabular-nums">
        {allocatedDisplay}
      </span>
    );
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={`${purchaseQtyColumnLabels.allocated} ${allocatedDisplay}`}
            className={cn(
              QTY_TRIGGER_CLASS,
              "font-semibold text-[var(--qty-allocated-fg)] dark:text-[var(--qty-allocated-fg-dark)]"
            )}
          />
        }
      >
        <span aria-hidden="true">{allocatedDisplay}</span>
        <ChevronDown
          className="text-muted-foreground h-3 w-3 shrink-0"
          aria-hidden="true"
        />
      </PopoverTrigger>
      <PopoverContent
        className="surface-portal w-72 p-3 shadow-xl"
        align="end"
      >
        <PopoverTitle className="mb-2 text-xs font-semibold">
          PO allocations & draft reservations
        </PopoverTitle>
        <div className="flex flex-col gap-1.5 text-xs">
          {inventoryQtyIsPositive(row.reservedQty) ? (
            <div className="flex items-center justify-between gap-3 pb-1">
              <span className="text-muted-foreground">Draft reserved qty</span>
              <span className="font-medium tabular-nums text-[var(--qty-pending-fg)] dark:text-[var(--qty-pending-fg-dark)]">
                {formatInventoryQtyForDisplay(row.reservedQty)}
              </span>
            </div>
          ) : null}
          {hasPoRows ? (
            <ul className="space-y-1">
              {allocations.map((entry) => (
                <li key={entry.purchaseOrderId}>
                  <Link
                    href={buyingPurchaseOrderDetailRoute(entry.purchaseOrderId)}
                    className="flex items-center justify-between gap-2 rounded px-1.5 py-1 hover:bg-muted"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-medium tabular-nums">
                        {entry.poNo}
                      </span>
                      {entry.supplierName?.trim() ? (
                        <span className="text-muted-foreground ml-1.5 truncate text-[11px]">
                          {entry.supplierName}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-semibold tabular-nums">
                        {formatInventoryQtyForDisplay(entry.allocatedQty)}
                      </span>
                      <StatusBadge status={entry.status} compact />
                      <ArrowUpRight
                        className="text-muted-foreground h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-[11px] leading-relaxed">
              No purchase orders are linked to this line yet. The total allocated
              quantity is shown above.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}