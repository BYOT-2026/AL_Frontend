"use client";

import { ChevronDown } from "lucide-react";

import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import type {
  SalesCart,
  SalesCartSummary,
} from "@/features/sales-order/model/sales-cart";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { sumInventoryQtyStrings } from "@/lib/inventory/inventory-qty-math";

const amountLabels = [
  ["Sale Order Value", "sales_order_value"],
  ["Issued Value", "issued_value"],
  ["Final Order Value", "final_order_value"],
  ["Payment Received", "payment_received"],
  ["Final Order Outstanding", "final_order_outstanding"],
] as const;
const progressLabels = [
  ["Fulfilment", "fulfilment_progress"],
  ["Final Orders", "billing_progress"],
  ["Collection", "collection_progress"],
] as const;

type ServiceAccessory = NonNullable<SalesCart["service_accessories"]>[number];

function accessoriesDeductedQty(
  accessories: readonly ServiceAccessory[]
): string {
  return sumInventoryQtyStrings(accessories.map((row) => row.qty)) ?? "0";
}

function AccessoriesDeductedCard({
  accessories,
}: {
  accessories: readonly ServiceAccessory[];
}) {
  const total = formatInventoryQtyForDisplay(
    accessoriesDeductedQty(accessories)
  );
  const label = (
    <p className="text-muted-foreground text-xs tracking-wide uppercase">
      Accessories Deducted
    </p>
  );
  if (accessories.length === 0) {
    return (
      <div>
        {label}
        <p className="text-lg font-semibold tracking-tight tabular-nums">
          {total}
        </p>
      </div>
    );
  }
  return (
    <div>
      {label}
      <Popover>
        <PopoverTrigger
          aria-label={`Accessories Deducted: ${total}. View breakdown`}
          className="text-primary focus-visible:ring-ring inline-flex items-center gap-1 text-lg font-semibold tracking-tight tabular-nums focus-visible:ring-2"
        >
          {total}
          <ChevronDown className="size-3.5" aria-hidden />
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="start">
          <p className="text-xs font-semibold">Accessories deducted</p>
          <ul className="space-y-1.5 text-xs">
            {accessories.map((row) => (
              <li
                key={row.item_id}
                className="flex items-center justify-between gap-3"
              >
                <span className="min-w-0 truncate">{row.item_name}</span>
                <span className="font-medium tabular-nums">
                  {formatInventoryQtyForDisplay(row.qty)}
                </span>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function SalesCartSummaryView({
  summary,
  accessories = [],
}: {
  summary: SalesCartSummary;
  accessories?: readonly ServiceAccessory[];
}) {
  return (
    <section
      className="border-border/60 bg-background/35 w-full space-y-4 rounded-lg border px-6 py-4 backdrop-blur-md"
      aria-label="Sales Cart summary"
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {amountLabels.map(([label, field]) => (
          <div key={field}>
            <p className="text-muted-foreground text-xs tracking-wide uppercase">
              {label}
            </p>
            <p className="text-lg font-semibold tracking-tight break-words tabular-nums">
              {formatSalesMoney(summary[field])}
            </p>
          </div>
        ))}
        <AccessoriesDeductedCard accessories={accessories} />
      </div>
      <div className="border-border/60 grid gap-4 border-t pt-3 sm:grid-cols-3">
        {progressLabels.map(([label, field]) => (
          <Progress
            key={field}
            value={Number(summary[field])}
            aria-label={label}
            className="gap-1 [&_[data-slot=progress-indicator]]:bg-[var(--status-success-fg)] dark:[&_[data-slot=progress-indicator]]:bg-[var(--status-success-fg-dark)] [&_[data-slot=progress-track]]:h-1.5"
          >
            <ProgressLabel className="text-muted-foreground text-xs">
              {label}
            </ProgressLabel>
            <ProgressValue className="text-xs">
              {() => `${summary[field]}%`}
            </ProgressValue>
          </Progress>
        ))}
      </div>
    </section>
  );
}
