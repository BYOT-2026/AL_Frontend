"use client";

import { useQuery } from "@tanstack/react-query";

import { listLeads } from "@/features/lead/api/list-leads";
import type { ListLeadsQuery } from "@/features/lead/model/lead.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseLeadsListOptions = ListLeadsQuery & {
  enabled?: boolean;
};

export function useLeadsList(query: UseLeadsListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("leads", "list", listQuery),
    enabled,
    queryFn: () => listLeads(listQuery),
  });
}