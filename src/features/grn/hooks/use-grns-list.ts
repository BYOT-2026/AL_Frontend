"use client";

import { useQuery } from "@tanstack/react-query";

import { listGrns } from "@/features/grn/api/list-grns";
import type { ListGrnsQuery } from "@/features/grn/model/grn.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseGrnsListOptions = ListGrnsQuery & {
  enabled?: boolean;
};

export function useGrnsList(query: UseGrnsListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("grns", "list", listQuery),
    enabled,
    queryFn: () => listGrns(listQuery),
  });
}