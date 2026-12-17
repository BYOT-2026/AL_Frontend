"use client";

import { useQuery } from "@tanstack/react-query";

import { listQuotations } from "@/features/quotation/api/list-quotations";
import { createQueryKey } from "@/lib/query/query-keys";

export type UseQuotationsListOptions = {
  status?: string;
  q?: string;
  limit?: number;
  offset?: number;
  enabled?: boolean;
};

export function useQuotationsList(options: UseQuotationsListOptions = {}) {
  const { enabled = true, ...query } = options;
  return useQuery({
    queryKey: createQueryKey("quotations", "list", query),
    enabled,
    queryFn: () => listQuotations(query),
  });
}