"use client";

import { useQuery } from "@tanstack/react-query";

import { listItems } from "@/features/item/api/list-items";
import type { ListItemsQuery } from "@/features/item/model/item.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseItemsListOptions = ListItemsQuery & {
  enabled?: boolean;
};

export function useItemsList(query: UseItemsListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("items", "list", listQuery),
    enabled,
    queryFn: () => listItems(listQuery),
  });
}