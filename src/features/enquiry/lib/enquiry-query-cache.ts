import type { QueryClient } from "@tanstack/react-query";

import { createQueryKey } from "@/lib/query/query-keys";

export function enquiryDetailQueryKey(enquiryId: string) {
  return createQueryKey("enquiry-orders", "detail", enquiryId);
}

/** After create, update, submit, or requirements upload — refresh list + detail. */
export async function invalidateEnquiryListAndDetail(
  queryClient: QueryClient,
  enquiryId?: string,
  options?: { activityReferenceId?: string | null }
): Promise<void> {
  const referenceId = options?.activityReferenceId?.trim() ?? "";
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: createQueryKey("enquiry-orders", "list"),
    }),
    enquiryId
      ? queryClient.invalidateQueries({
          queryKey: enquiryDetailQueryKey(enquiryId),
        })
      : Promise.resolve(),
    referenceId
      ? queryClient.invalidateQueries({
          queryKey: createQueryKey("activities", "list", referenceId),
        })
      : Promise.resolve(),
    queryClient.invalidateQueries({
      queryKey: createQueryKey("kanban"),
    }),
  ]);
  await queryClient.refetchQueries({
    queryKey: createQueryKey("enquiry-orders", "list"),
    type: "active",
  });
}
