import type { QueryClient } from "@tanstack/react-query";

import type { GrnDetail } from "@/features/grn/model/grn.types";
import { createQueryKey } from "@/lib/query/query-keys";

export function grnDetailQueryKey(grnId: string) {
  return createQueryKey("grns", "detail", grnId);
}

/** List API returns full `GrnDetail` rows — seed detail cache so Edit/View opens immediately. */
export function seedGrnDetailQueryCache(
  queryClient: QueryClient,
  grn: GrnDetail
): void {
  queryClient.setQueryData(grnDetailQueryKey(grn.id), grn);
}

/** After create, update, submit, or cancel — refresh list and optional detail. */
export async function invalidateGrnListAndDetail(
  queryClient: QueryClient,
  grnId?: string
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: createQueryKey("grns", "list"),
    }),
    grnId
      ? queryClient.invalidateQueries({
          queryKey: grnDetailQueryKey(grnId),
        })
      : Promise.resolve(),
  ]);
}