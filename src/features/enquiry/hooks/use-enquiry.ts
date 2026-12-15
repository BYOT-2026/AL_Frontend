"use client";

import { useQuery } from "@tanstack/react-query";

import { getEnquiryById } from "@/features/enquiry/api/get-enquiry";
import { createQueryKey } from "@/lib/query/query-keys";

export function useEnquiry(enquiryId: string, enabled = true) {
  return useQuery({
    queryKey: createQueryKey("enquiry-orders", "detail", enquiryId),
    enabled: enabled && enquiryId.trim() !== "",
    queryFn: () => getEnquiryById(enquiryId),
  });
}