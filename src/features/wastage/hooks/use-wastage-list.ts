"use client";

import { useQuery } from "@tanstack/react-query";

import { listWastage } from "@/features/wastage/api/list-wastage";
import type { ListWastageQuery } from "@/features/wastage/model/wastage.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseWastageListOptions = ListWastageQuery & {
  enabled?: boolean;
};

export function useWastageList(query: UseWastageListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("wastage", "list", listQuery),
    enabled,
    queryFn: () => listWastage(listQuery),
  });
}