"use client";

import * as React from "react";

import { useItemsList } from "@/features/item/hooks/use-items-list";
import type { Item } from "@/features/item/model/item.types";

function mergeItemCatalogPages(
  active: readonly Item[],
  disabled: readonly Item[]
): Item[] {
  const byId = new Map<string, Item>();
  for (const item of [...active, ...disabled]) {
    byId.set(item.id, item);
  }
  return [...byId.values()].sort((a, b) =>
    a.skuName.localeCompare(b.skuName)
  );
}

/** Active + disabled stock items for adjustment/transfer write screens. */
export function useStockWriteItemsCatalog(enabled: boolean) {
  const activeQuery = useItemsList({
    limit: 100,
    offset: 0,
    is_stock_item: true,
    status: "active",
    enabled,
  });

  const disabledQuery = useItemsList({
    limit: 100,
    offset: 0,
    is_stock_item: true,
    status: "disabled",
    enabled: enabled && activeQuery.isSuccess && !activeQuery.isError,
  });

  const items = React.useMemo(
    () =>
      mergeItemCatalogPages(
        activeQuery.data?.items ?? [],
        disabledQuery.data?.items ?? []
      ),
    [activeQuery.data?.items, disabledQuery.data?.items]
  );

  const isLoading =
    activeQuery.isLoading ||
    (items.length === 0 && disabledQuery.isLoading);

  return {
    items,
    isLoading,
    activeQuery,
    disabledQuery,
  };
}