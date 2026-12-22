"use client";

import { useQuery } from "@tanstack/react-query";

import { listSalesOrders } from "@/features/sales-order/api/list-sales-orders";
import type { ListSalesOrdersQuery } from "@/features/sales-order/model/sales-order.types";
import { createQueryKey } from "@/lib/query/query-keys";

export function useSalesOrdersList(
  query: ListSalesOrdersQuery,
  enabled: boolean
) {
  return useQuery({
    queryKey: createQueryKey("sales-orders", "list", query),
    enabled,
    queryFn: () => listSalesOrders(query),
  });
}
