"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChevronDown } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getFinalOrder } from "@/features/sales-order/api/sales-fulfillment";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";
import { finalOrderDetailTabQuery } from "@/features/sales-order/model/final-order-detail-tab";
import { createQueryKey } from "@/lib/query/query-keys";
import { sellingFinalOrderDetailRoute } from "@/lib/routes/master-routes";

export function FinalOrderLedgerIdPopover({
  finalOrderId,
  finalOrderNumber,
  tallyInvoiceNo,
}: {
  finalOrderId: string;
  finalOrderNumber: string;
  tallyInvoiceNo?: string | null;
}) {
  const [open, setOpen] = React.useState(false);
  const needsLookup = tallyInvoiceNo === undefined;
  const detailQuery = useQuery({
    queryKey: createQueryKey("final-orders", "detail", finalOrderId),
    queryFn: () => getFinalOrder(finalOrderId),
    enabled: open && needsLookup,
  });
  const mappedInvoice =
    (needsLookup
      ? detailQuery.data?.tally_invoice_no
      : tallyInvoiceNo
    )?.trim() ?? "";
  const displayNumber = formatSalesOrderNumberForDisplay(finalOrderNumber);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`${displayNumber}. View Tally invoice mapping`}
        className="text-primary focus-visible:ring-ring inline-flex items-center gap-1 rounded px-0 py-0.5 font-mono text-xs font-medium hover:underline focus-visible:ring-2"
      >
        {displayNumber}
        <ChevronDown className="text-muted-foreground size-3" aria-hidden />
      </PopoverTrigger>
      <PopoverContent className="w-60 p-3" align="start">
        <p className="text-xs font-semibold">Tally Invoice Mapping</p>
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Final Order</span>
            <span className="font-mono font-medium">{displayNumber}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Tally Invoice ID</span>
            {detailQuery.isLoading ? (
              <span className="text-muted-foreground">Loading…</span>
            ) : mappedInvoice ? (
              <span className="font-mono font-semibold">{mappedInvoice}</span>
            ) : (
              <span className="text-muted-foreground">Not Mapped</span>
            )}
          </div>
          <Link
            href={`${sellingFinalOrderDetailRoute(finalOrderId)}${finalOrderDetailTabQuery("billing")}`}
            className="text-primary mt-1 flex items-center justify-between border-t pt-2 text-xs font-medium hover:underline"
          >
            <span>Open in Tally Mapper</span>
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
