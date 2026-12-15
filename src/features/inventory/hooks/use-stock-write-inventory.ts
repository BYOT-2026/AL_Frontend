"use client";

import * as React from "react";

import { useInventoryList } from "@/features/inventory/hooks/use-inventory-list";
import { useStockWriteItemsCatalog } from "@/features/item/hooks/use-stock-write-items-catalog";
import { mergeInventoryWithStockCatalog } from "@/lib/inventory/merge-inventory-catalog";

/** Inventory rows merged with stock catalog — used for adjustment/transfer create screens. */
export function useStockWriteInventory(enabled: boolean) {
  const inventoryQuery = useInventoryList({
    limit: 100,
    offset: 0,
    enabled,
  });

  const catalog = useStockWriteItemsCatalog(
    enabled && inventoryQuery.isSuccess && !inventoryQuery.isError
  );

  const items = React.useMemo(
    () =>
      mergeInventoryWithStockCatalog(
        inventoryQuery.data?.items ?? [],
        catalog.items
      ),
    [catalog.items, inventoryQuery.data?.items]
  );

  const isLoading =
    inventoryQuery.isLoading ||
    (items.length === 0 && catalog.isLoading);

  return {
    items,
    isLoading,
    inventoryQuery,
    catalogQuery: catalog,
  };
}