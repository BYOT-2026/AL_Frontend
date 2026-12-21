"use client";

import { useQuery } from "@tanstack/react-query";

import type { DocumentQuickLink } from "@/components/shared/document-quick-links-rail";
import {
  getReferenceQuickLinks,
  type ReferenceQuickLinksContext,
} from "@/features/sales-cycle/api/get-reference-quick-links";
import { createQueryKey } from "@/lib/query/query-keys";

export function useReferenceQuickLinks(
  referenceId: string | null | undefined,
  context: ReferenceQuickLinksContext = {},
  enabled = true
) {
  const trimmed = referenceId?.trim() ?? "";
  return useQuery({
    queryKey: createQueryKey("references", "quick-links", trimmed, context),
    enabled: enabled && trimmed.length > 0,
    queryFn: (): Promise<DocumentQuickLink[]> =>
      getReferenceQuickLinks(trimmed, context),
  });
}