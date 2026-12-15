"use client";

import { useQuery } from "@tanstack/react-query";

import { listAllItems } from "@/features/item/api/list-all-items";
import { grnEligibleStockItems } from "@/features/grn/lib/grn-item-combobox";
import { createQueryKey } from "@/lib/query/query-keys";

type UseGrnStockItemsCatalogOptions = {
  enabled?: boolean;
};

/** All active stock items (paginated) for GRN pickers and invoice matching. */
export function useGrnStockItemsCatalog({
  enabled = true,
}: UseGrnStockItemsCatalogOptions = {}) {
  const listQuery = useQuery({
    queryKey: createQueryKey("items", "grn-stock-catalog"),
    enabled,
    queryFn: () =>
      listAllItems({
        is_stock_item: true,
        status: "active",
      }),
    staleTime: 60_000,
  });

  const items = grnEligibleStockItems(listQuery.data ?? []);

  return {
    items,
    listQuery,
    isLoading: listQuery.isLoading,
    isSuccess: listQuery.isSuccess,
    refetch: listQuery.refetch,
  };
}