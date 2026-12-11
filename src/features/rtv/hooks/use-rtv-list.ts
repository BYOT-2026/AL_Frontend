"use client";

import { useQuery } from "@tanstack/react-query";

import { listRtv } from "@/features/rtv/api/list-rtv";
import type { ListRtvQuery } from "@/features/rtv/model/rtv.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseRtvListOptions = ListRtvQuery & {
  enabled?: boolean;
};

export function useRtvList(query: UseRtvListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("rtv", "list", listQuery),
    enabled,
    queryFn: () => listRtv(listQuery),
  });
}