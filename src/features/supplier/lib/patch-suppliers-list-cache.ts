import type { SupplierListPage } from "@/features/supplier/api/list-suppliers";
import type { Supplier } from "@/features/supplier/model/supplier.types";
import type { QueryClient } from "@tanstack/react-query";
import { createQueryKey } from "@/lib/query/query-keys";

/** Merge fields after PATCH when the API response omits them (e.g. `status`). */
export function patchSuppliersListCache(
  queryClient: QueryClient,
  supplierId: string,
  patch: Partial<Supplier>
): void {
  queryClient.setQueriesData(
    { queryKey: createQueryKey("suppliers", "list"), exact: false },
    (old: SupplierListPage | undefined) => {
      if (!old) return old;
      return {
        ...old,
        items: old.items.map((row) =>
          row.id === supplierId ? { ...row, ...patch } : row
        ),
      };
    }
  );
}