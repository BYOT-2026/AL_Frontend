"use client";

import { useQuery } from "@tanstack/react-query";

import { listSuppliers } from "@/features/supplier/api/list-suppliers";
import type { ListSuppliersQuery } from "@/features/supplier/model/supplier.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseSuppliersListOptions = ListSuppliersQuery & {
  enabled?: boolean;
};

export function useSuppliersList(query: UseSuppliersListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("suppliers", "list", listQuery),
    enabled,
    queryFn: () => listSuppliers(listQuery),
  });
}