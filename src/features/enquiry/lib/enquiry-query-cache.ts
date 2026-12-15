import type { QueryClient } from "@tanstack/react-query";

import { createQueryKey } from "@/lib/query/query-keys";

export function enquiryDetailQueryKey(enquiryId: string) {
  return createQueryKey("enquiry-orders", "detail", enquiryId);
}

/** After create, update, submit, or requirements upload — refresh list + detail. */
export async function invalidateEnquiryListAndDetail(
  queryClient: QueryClient,
  enquiryId?: string
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: createQueryKey("enquiry-orders", "list"),
    }),
    enquiryId
      ? queryClient.invalidateQueries({
          queryKey: enquiryDetailQueryKey(enquiryId),
        })
      : Promise.resolve(),
  ]);
  await queryClient.refetchQueries({
    queryKey: createQueryKey("enquiry-orders", "list"),
    type: "active",
  });
}