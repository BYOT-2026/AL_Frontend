"use client";

import { useQuery } from "@tanstack/react-query";

import { getSupplierById } from "@/features/supplier/api/get-supplier";
import { createQueryKey } from "@/lib/query/query-keys";

type UseSupplierOptions = {
  supplierId: string;
  enabled?: boolean;
};

export function useSupplier({ supplierId, enabled = true }: UseSupplierOptions) {
  return useQuery({
    queryKey: createQueryKey("suppliers", "detail", supplierId),
    enabled: enabled && supplierId.length > 0,
    queryFn: () => getSupplierById(supplierId),
    staleTime: 60_000,
  });
}