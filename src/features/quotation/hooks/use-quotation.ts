"use client";

import { useQuery } from "@tanstack/react-query";

import { getQuotationById } from "@/features/quotation/api/get-quotation";
import { createQueryKey } from "@/lib/query/query-keys";

export function useQuotation({
  quotationId,
  enabled = true,
}: {
  quotationId: string;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: createQueryKey("quotations", "detail", quotationId),
    enabled: enabled && quotationId.length > 0,
    queryFn: () => getQuotationById(quotationId),
  });
}