"use client";

import { useQuery } from "@tanstack/react-query";

import { listEnquiries } from "@/features/enquiry/api/list-enquiries";
import type { ListEnquiriesQuery } from "@/features/enquiry/model/enquiry.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseEnquiriesListOptions = ListEnquiriesQuery & {
  enabled?: boolean;
};

export function useEnquiriesList(options: UseEnquiriesListOptions = {}) {
  const { enabled = true, ...listQuery } = options;
  return useQuery({
    queryKey: createQueryKey("enquiry-orders", "list", listQuery),
    enabled,
    queryFn: () => listEnquiries(listQuery),
    refetchOnMount: "always",
  });
}