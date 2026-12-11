import { SUPPLIER_ENDPOINTS } from "@/features/supplier/api/endpoints";
import {
  listSuppliersQuerySchema,
  normalizeSupplier,
  supplierListResponseDtoSchema,
  type ListSuppliersQuery,
  type Supplier,
} from "@/features/supplier/model/supplier.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type SupplierListPage = {
  items: Supplier[];
  limit: number;
  offset: number;
  total: number;
};

export async function listSuppliers(
  query: ListSuppliersQuery = {}
): Promise<SupplierListPage> {
  const params = listSuppliersQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(SUPPLIER_ENDPOINTS.list, {
    query: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = supplierListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Suppliers list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeSupplier),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}