import { SUPPLIER_ENDPOINTS } from "@/features/supplier/api/endpoints";
import {
  normalizeSupplier,
  supplierCreateRequestSchema,
  supplierResponseDtoSchema,
  type Supplier,
  type SupplierCreateRequest,
} from "@/features/supplier/model/supplier.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createSupplier(
  body: SupplierCreateRequest
): Promise<Supplier> {
  const payload = supplierCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(SUPPLIER_ENDPOINTS.create, payload);

  const parsed = supplierResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Supplier was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeSupplier(parsed.data);
}