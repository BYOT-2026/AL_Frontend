import { SUPPLIER_ENDPOINTS } from "@/features/supplier/api/endpoints";
import {
  normalizeSupplier,
  supplierResponseDtoSchema,
  supplierUpdateRequestSchema,
  type Supplier,
  type SupplierUpdateRequest,
} from "@/features/supplier/model/supplier.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateSupplierById(
  supplierId: string,
  body: SupplierUpdateRequest
): Promise<Supplier> {
  const payload = supplierUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    SUPPLIER_ENDPOINTS.byId(supplierId),
    payload
  );

  const parsed = supplierResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Supplier was updated but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const supplier = normalizeSupplier(parsed.data);
  if (payload.status != null && supplier.status !== payload.status) {
    return { ...supplier, status: payload.status };
  }
  return supplier;
}