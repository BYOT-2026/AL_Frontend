import { CUSTOMER_ENDPOINTS } from "@/features/customer/api/endpoints";
import {
  customerListResponseDtoSchema,
  listCustomersQuerySchema,
  normalizeCustomer,
  type Customer,
  type ListCustomersQuery,
} from "@/features/customer/model/customer.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type CustomerListPage = {
  items: Customer[];
  limit: number;
  offset: number;
  total: number;
};

export async function listCustomers(
  query: ListCustomersQuery = {}
): Promise<CustomerListPage> {
  const params = listCustomersQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(CUSTOMER_ENDPOINTS.list, {
    query: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = customerListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Customers list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeCustomer),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}