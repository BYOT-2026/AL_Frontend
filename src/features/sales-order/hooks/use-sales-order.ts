"use client";

import { useQuery } from "@tanstack/react-query";

import { getSalesOrderById } from "@/features/sales-order/api/get-sales-order";
import { createQueryKey } from "@/lib/query/query-keys";

export function useSalesOrder(
  salesOrderId: string | undefined,
  enabled: boolean
) {
  const id = salesOrderId?.trim() ?? "";
  return useQuery({
    queryKey: createQueryKey("sales-orders", "detail", id),
    enabled: enabled && id !== "",
    queryFn: () => getSalesOrderById(id),
  });
}
