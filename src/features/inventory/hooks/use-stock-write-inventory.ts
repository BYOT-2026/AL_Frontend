"use client";

import { useInventoryList } from "@/features/inventory/hooks/use-inventory-list";

/** Stock items for adjustment/transfer create screens (`include_zero` from inventory API). */
export function useStockWriteInventory(enabled: boolean) {
  const inventoryQuery = useInventoryList({
    limit: 100,
    offset: 0,
    include_zero: true,
    enabled,
  });

  return {
    items: inventoryQuery.data?.items ?? [],
    isLoading: inventoryQuery.isLoading,
    inventoryQuery,
  };
}