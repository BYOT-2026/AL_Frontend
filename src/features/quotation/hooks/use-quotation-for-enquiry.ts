import { useQuery } from "@tanstack/react-query";

import { findQuotationListItemByEnquiryId } from "@/features/quotation/api/find-quotation-by-enquiry-id";
import { createQueryKey } from "@/lib/query/query-keys";

export function useQuotationForEnquiry(
  enquiryId: string,
  enabled: boolean
) {
  const id = enquiryId.trim();

  return useQuery({
    queryKey: createQueryKey("quotations", "by-enquiry", id),
    queryFn: () => findQuotationListItemByEnquiryId(id),
    enabled: enabled && id.length > 0,
  });
}