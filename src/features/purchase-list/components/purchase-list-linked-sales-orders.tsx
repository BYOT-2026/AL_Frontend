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
import { formatPurchaseListSourceType } from "@/features/purchase-list/model/purchase-list-display";
import type { LinkedSalesOrderSummary } from "@/features/purchase-list/model/purchase-list.types";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";
import { formatPurchaseListIdForDisplay } from "@/features/purchase-list/model/purchase-list-display";
import {
  buyingPurchaseListSubmittedBatchRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";
import { statusBadgeClass } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const SALES_ORDER_SOURCE_BADGE_CLASS = cn(
  statusBadgeClass("Sales Order", { tone: "danger", compact: true }),
  "inline-flex cursor-pointer items-center gap-1 transition-colors",
  "hover:bg-[color-mix(in_oklab,var(--status-danger-bg)_75%,var(--status-danger-fg))]",
  "dark:hover:bg-[color-mix(in_oklab,var(--status-danger-bg-dark)_80%,var(--status-danger-fg-dark))]"
);

function isSalesOrderSourceType(sourceType: string): boolean {
  const normalized = sourceType.trim().toLowerCase().replace(/\s+/g, "_");
  return normalized === "sales_order" || normalized === "salesorder";
}

function isManualSourceType(sourceType: string): boolean {
  return sourceType.trim().toLowerCase() === "manual";
}

function linkedSalesOrderPartyLine(row: LinkedSalesOrderSummary): string {
  const customer = row.customerName?.trim() ?? "";
  const executive = row.salesExecutiveName?.trim() ?? "";
  if (customer && executive) return `${customer} · ${executive}`;
  if (customer) return customer;
  if (executive) return executive;
  return formatSalesOrderNumberForDisplay(row.salesOrderNumber);
}

export function PurchaseListCreatedByCell({
  sourceType,
  salesOrders,
}: {
  sourceType: string;
  salesOrders: LinkedSalesOrderSummary[];
}) {
  const label = formatPurchaseListSourceType(sourceType);

  if (isSalesOrderSourceType(sourceType) && salesOrders.length > 0) {
    return (
      <Popover>
        <PopoverTrigger
          render={
            <button type="button" className={SALES_ORDER_SOURCE_BADGE_CLASS} />
          }
        >
          {label}
          <ChevronDown className="h-3 w-3 shrink-0" aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent className="surface-portal w-56 p-2.5 shadow-xl" align="start">
          <PopoverTitle className="mb-1.5 text-xs font-semibold">
            Linked sales orders
          </PopoverTitle>
          <ul className="space-y-1">
            {salesOrders.map((so) => (
              <li key={so.id}>
                <Link
                  href={sellingSalesOrderDetailRoute(so.id)}
                  className="flex items-center justify-between gap-2 rounded px-2 py-1 text-xs font-medium hover:bg-muted"
                >
                  <span className="font-mono tabular-nums">
                    {formatSalesOrderNumberForDisplay(so.salesOrderNumber)}
                  </span>
                  <ArrowUpRight
                    className="text-muted-foreground h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    );
  }

  if (label === "Manual") {
    return <StatusBadge status="Manual" tone="purple" compact />;
  }

  if (isSalesOrderSourceType(sourceType)) {
    return <StatusBadge status={label} tone="danger" compact />;
  }

  return <span className="text-sm">{label}</span>;
}

export function PurchaseListRequiredByCell({
  sourceType,
  createdByName,
  manualRequiredByFallback,
  salesOrders,
}: {
  sourceType: string;
  createdByName: string | null;
  /** Until the API returns `created_by_name`, show the signed-in user for manual rows. */
  manualRequiredByFallback?: string | null;
  salesOrders: LinkedSalesOrderSummary[];
}) {
  if (salesOrders.length === 0) {
    if (isManualSourceType(sourceType)) {
      const name =
        createdByName?.trim() ||
        manualRequiredByFallback?.trim() ||
        "";
      if (name !== "") {
        return <span className="text-xs">{name}</span>;
      }
    }
    return <span className="text-muted-foreground text-xs">—</span>;
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="text-foreground hover:bg-foreground/5 dark:hover:bg-white/10 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
          />
        }
      >
        {salesOrders.length} tagged
        <ChevronDown className="text-muted-foreground h-3 w-3" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent className="surface-portal w-72 p-2.5 shadow-xl" align="start">
        <PopoverTitle className="text-muted-foreground mb-1.5 text-[11px] font-semibold">
          Customer · sales executive
        </PopoverTitle>
        <ul className="space-y-1">
          {salesOrders.map((so) => (
            <li key={so.id}>
              <Link
                href={sellingSalesOrderDetailRoute(so.id)}
                className="flex items-center justify-between gap-2 rounded px-2 py-1 text-xs hover:bg-muted"
              >
                <span className="truncate">{linkedSalesOrderPartyLine(so)}</span>
                <ArrowUpRight
                  className="text-muted-foreground h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function PurchaseListBatchLink({
  batchNo,
  className,
}: {
  batchNo: string;
  className?: string;
}) {
  const label = formatPurchaseListIdForDisplay(batchNo);
  return (
    <Link
      href={buyingPurchaseListSubmittedBatchRoute(batchNo)}
      className={cn(
        "text-primary hover:bg-muted inline-flex max-w-full items-center gap-1 rounded px-1 py-0.5 font-mono text-xs uppercase tabular-nums",
        className
      )}
    >
      <span className="truncate">{label}</span>
      <ArrowUpRight
        className="text-muted-foreground h-3.5 w-3.5 shrink-0"
        aria-hidden="true"
      />
    </Link>
  );
}

export function PurchaseQueuePurchaseListIdCell({
  batchNos,
}: {
  batchNos: string[];
}) {
  if (batchNos.length === 0) {
    return <span className="text-muted-foreground text-xs">—</span>;
  }

  if (batchNos.length === 1) {
    return <PurchaseListBatchLink batchNo={batchNos[0] ?? ""} />;
  }

  const first = batchNos[0] ?? "";
  const additional = batchNos.slice(1);

  return (
    <div className="flex flex-wrap items-center gap-1">
      <PurchaseListBatchLink batchNo={first} />
      <Popover>
        <PopoverTrigger
          render={
            <button
              type="button"
              className="text-primary hover:bg-muted inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-medium"
            />
          }
        >
          +{additional.length}
          <ChevronDown className="text-muted-foreground h-3 w-3 shrink-0" aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent className="surface-portal w-72 p-2.5 shadow-xl" align="end">
          <PopoverTitle className="mb-1.5 text-xs font-semibold">
            From purchase list
          </PopoverTitle>
          <ul className="max-h-48 space-y-1 overflow-y-auto">
            {additional.map((batchNo) => (
              <li key={batchNo}>
                <PurchaseListBatchLink batchNo={batchNo} className="w-full" />
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
}