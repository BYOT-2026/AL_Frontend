"use client";

import { useQueries } from "@tanstack/react-query";
import * as React from "react";

import { getEnquiryByReferenceId } from "@/features/enquiry/api/get-enquiry-by-reference";
import type { QuotationListItemModel } from "@/features/quotation/model/quotation.types";
import { createQueryKey } from "@/lib/query/query-keys";

export type QuotationListEnquiryLookup = {
  enquiryId: string;
  enquiryNumber: string;
};

export function useQuotationListEnquiryLookups(
  items: QuotationListItemModel[],
  enabled: boolean
): ReadonlyMap<string, QuotationListEnquiryLookup> {
  const referenceIds = React.useMemo(() => {
    const ids = new Set<string>();
    for (const row of items) {
      if (!row.enquiryId?.trim()) continue;
      const referenceId = row.referenceId?.trim() ?? "";
      if (referenceId !== "") ids.add(referenceId);
    }
    return [...ids];
  }, [items]);

  const queries = useQueries({
    queries: referenceIds.map((referenceId) => ({
      queryKey: createQueryKey("enquiry-orders", "by-reference", referenceId),
      queryFn: () => getEnquiryByReferenceId(referenceId),
      enabled: enabled && referenceIds.length > 0,
      staleTime: 60_000,
    })),
  });

  return React.useMemo(() => {
    const map = new Map<string, QuotationListEnquiryLookup>();
    referenceIds.forEach((referenceId, index) => {
      const lookup = queries[index]?.data;
      if (!lookup) return;
      map.set(referenceId, {
        enquiryId: lookup.id,
        enquiryNumber: lookup.enquiryNumber,
      });
    });
    return map;
  }, [queries, referenceIds]);
}