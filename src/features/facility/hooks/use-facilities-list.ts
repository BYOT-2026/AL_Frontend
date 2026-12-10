"use client";

import { useQuery } from "@tanstack/react-query";

import { listFacilities } from "@/features/facility/api/list-facilities";
import type { ListFacilitiesQuery } from "@/features/facility/model/facility.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseFacilitiesListOptions = ListFacilitiesQuery & {
  enabled?: boolean;
};

export function useFacilitiesList(query: UseFacilitiesListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("facilities", "list", listQuery),
    enabled,
    queryFn: () => listFacilities(listQuery),
  });
}