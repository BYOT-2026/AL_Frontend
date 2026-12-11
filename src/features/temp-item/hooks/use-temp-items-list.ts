"use client";

import { useQuery } from "@tanstack/react-query";

import { listTempItems } from "@/features/temp-item/api/list-temp-items";
import type { ListTempItemsQuery } from "@/features/temp-item/model/temp-item.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseTempItemsListOptions = ListTempItemsQuery & {
  enabled?: boolean;
};

export function useTempItemsList(query: UseTempItemsListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("temp-items", "list", listQuery),
    enabled,
    queryFn: () => listTempItems(listQuery),
  });
}