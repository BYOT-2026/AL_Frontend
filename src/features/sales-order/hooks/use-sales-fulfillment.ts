"use client";

import { getSalesCart } from "@/features/sales-order/api/get-sales-cart";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSalesSlip,
  listSalesOrderSlips,
} from "@/features/sales-order/api/sales-fulfillment";
import { listInventory, type InventoryItem } from "@/features/inventory";
import { createQueryKey } from "@/lib/query/query-keys";

async function loadIssueInventory(): Promise<InventoryItem[]> {
  const items: InventoryItem[] = [];
  let offset = 0;
  for (;;) {
    const result = await listInventory({
      limit: 100,
      offset,
      include_zero: true,
      status: "active",
    });
    items.push(...result.items);
    if (result.items.length === 0 || items.length >= result.total) return items;
    offset += result.items.length;
  }
}

export function useSalesCart(orderId: string, enabled: boolean) {
  return useQuery({
    queryKey: createQueryKey("sales-orders", "cart", orderId),
    queryFn: () => getSalesCart(orderId),
    enabled,
  });
}

export function useSalesFulfillment(
  orderId: string,
  slipOffset: number,
  enabled: boolean,
  needsIssueInventory = false
) {
  const cart = useSalesCart(orderId, enabled);
  const slips = useQuery({
    queryKey: createQueryKey("sales-orders", orderId, "slips", slipOffset),
    queryFn: () => listSalesOrderSlips(orderId, slipOffset),
    enabled,
  });
  const inventory = useQuery({
    queryKey: createQueryKey("inventory", "sales-fulfillment"),
    queryFn: loadIssueInventory,
    enabled: enabled && needsIssueInventory,
  });
  const client = useQueryClient();
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: createQueryKey("sales-orders") }),
      client.invalidateQueries({ queryKey: createQueryKey("purchase-list") }),
      client.invalidateQueries({ queryKey: createQueryKey("inventory") }),
      client.invalidateQueries({ queryKey: createQueryKey("activities") }),
      client.invalidateQueries({ queryKey: createQueryKey("sales-ledgers") }),
      client.invalidateQueries({
        queryKey: createQueryKey("references", "quick-links"),
      }),
      client.invalidateQueries({ queryKey: createQueryKey("kanban") }),
    ]);
  };
  return { cart, slips, inventory, refresh };
}

export function useSalesSlipDetail(slipId: string | null) {
  return useQuery({
    queryKey: createQueryKey("sales-orders", "slip", slipId ?? ""),
    queryFn: () => getSalesSlip(slipId ?? ""),
    enabled: Boolean(slipId),
  });
}
