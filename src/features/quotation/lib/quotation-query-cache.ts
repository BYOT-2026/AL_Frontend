import type { QueryClient } from "@tanstack/react-query";

import { createQueryKey } from "@/lib/query/query-keys";

export function quotationDetailQueryKey(quotationId: string) {
  return createQueryKey("quotations", "detail", quotationId);
}

/** After create, save, or submit — refresh list + detail caches. */
export async function invalidateQuotationListAndDetail(
  queryClient: QueryClient,
  quotationId?: string
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: createQueryKey("quotations", "list"),
    }),
    quotationId
      ? queryClient.invalidateQueries({
          queryKey: quotationDetailQueryKey(quotationId),
        })
      : Promise.resolve(),
    quotationId
      ? queryClient.invalidateQueries({
          queryKey: createQueryKey("quotations", "by-enquiry"),
        })
      : Promise.resolve(),
    queryClient.invalidateQueries({
      queryKey: createQueryKey("references", "quick-links"),
    }),
    queryClient.invalidateQueries({
      queryKey: createQueryKey("kanban"),
    }),
  ]);
  await queryClient.refetchQueries({
    queryKey: createQueryKey("quotations", "list"),
    type: "active",
  });
}
