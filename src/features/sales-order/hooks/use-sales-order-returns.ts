"use client";

import { useQuery } from "@tanstack/react-query";

import { listSalesOrderReturns } from "@/features/sales-order/api/list-sales-order-returns";
import { createQueryKey } from "@/lib/query/query-keys";

export function useSalesOrderReturns(orderId: string, enabled: boolean) {
  return useQuery({
    queryKey: createQueryKey("sales-orders", orderId, "returns"),
    queryFn: () => listSalesOrderReturns(orderId),
    enabled,
  });
}
