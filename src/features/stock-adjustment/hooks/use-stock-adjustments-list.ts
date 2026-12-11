"use client";

import { useQuery } from "@tanstack/react-query";

import { listStockAdjustments } from "@/features/stock-adjustment/api/list-stock-adjustments";
import type { ListStockAdjustmentsQuery } from "@/features/stock-adjustment/model/stock-adjustment.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseStockAdjustmentsListOptions = ListStockAdjustmentsQuery & {
  enabled?: boolean;
};

export function useStockAdjustmentsList(
  query: UseStockAdjustmentsListOptions = {}
) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("stock-adjustments", "list", listQuery),
    enabled,
    queryFn: () => listStockAdjustments(listQuery),
  });
}