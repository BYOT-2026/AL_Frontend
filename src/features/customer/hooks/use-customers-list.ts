"use client";

import { useQuery } from "@tanstack/react-query";

import { listCustomers } from "@/features/customer/api/list-customers";
import type { ListCustomersQuery } from "@/features/customer/model/customer.types";
import { createQueryKey } from "@/lib/query/query-keys";

type UseCustomersListOptions = ListCustomersQuery & {
  enabled?: boolean;
};

export function useCustomersList(query: UseCustomersListOptions = {}) {
  const { enabled = true, ...listQuery } = query;
  return useQuery({
    queryKey: createQueryKey("customers", "list", listQuery),
    enabled,
    queryFn: () => listCustomers(listQuery),
  });
}