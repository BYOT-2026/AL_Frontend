"use client";

import { useSalesOrder } from "@/features/sales-order";

export function ApprovalCustomerName({
  salesOrderId,
}: {
  salesOrderId: string | null;
}) {
  const order = useSalesOrder(salesOrderId ?? undefined, Boolean(salesOrderId));
  return (
    <div>
      <dt className="text-muted-foreground">Customer</dt>
      <dd className="font-medium">
        {order.data?.customerName?.trim() ||
          (salesOrderId && order.isPending
            ? "Loading customer…"
            : "Unavailable")}
      </dd>
    </div>
  );
}
