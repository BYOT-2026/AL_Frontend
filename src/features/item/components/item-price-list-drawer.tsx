"use client";

import * as React from "react";

import { PriceListDrawer } from "@/components/erp/price-list-drawer";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useItemsList } from "@/features/item/hooks/use-items-list";
import { itemToPriceListRow } from "@/features/item/model/item-price-list";

const PRICE_LIST_PAGE_SIZE = 100;

export type ItemPriceListDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ItemPriceListDrawer({
  open,
  onOpenChange,
}: ItemPriceListDrawerProps) {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const listQuery = useItemsList({
    enabled: open && queriesEnabled,
    limit: PRICE_LIST_PAGE_SIZE,
    offset: 0,
    status: "active",
  });

  const rows = React.useMemo(
    () => (listQuery.data?.items ?? []).map(itemToPriceListRow),
    [listQuery.data?.items]
  );

  const total = listQuery.data?.total ?? 0;
  const description =
    total > PRICE_LIST_PAGE_SIZE
      ? `Showing ${rows.length} of ${total} active items.`
      : `${total} active item${total === 1 ? "" : "s"}.`;

  return (
    <PriceListDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Price list"
      description={listQuery.isLoading ? "Loading…" : description}
      rows={rows}
      isLoading={listQuery.isLoading}
    />
  );
}