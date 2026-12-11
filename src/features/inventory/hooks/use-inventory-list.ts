"use client";

import { useQuery } from "@tanstack/react-query";

import { listInventory } from "@/features/inventory/api/list-inventory";
import type { ListInventoryQuery } from "@/features/inventory/model/inventory.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseInventoryListOptions = ListInventoryQuery & {
  enabled?: boolean;
};

export function useInventoryList(query: UseInventoryListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("inventory", "list", listQuery),
    enabled,
    queryFn: () => listInventory(listQuery),
  });
}