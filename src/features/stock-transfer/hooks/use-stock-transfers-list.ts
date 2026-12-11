"use client";

import { useQuery } from "@tanstack/react-query";

import { listStockTransfers } from "@/features/stock-transfer/api/list-stock-transfers";
import type { ListStockTransfersQuery } from "@/features/stock-transfer/model/stock-transfer.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseStockTransfersListOptions = ListStockTransfersQuery & {
  enabled?: boolean;
};

export function useStockTransfersList(
  query: UseStockTransfersListOptions = {}
) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("stock-transfers", "list", listQuery),
    enabled,
    queryFn: () => listStockTransfers(listQuery),
  });
}