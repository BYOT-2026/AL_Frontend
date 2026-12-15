import { SUPPLIER_ENDPOINTS } from "@/features/supplier/api/endpoints";
import {
  normalizeSupplier,
  supplierResponseDtoSchema,
  type Supplier,
} from "@/features/supplier/model/supplier.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

/** GET /api/v1/suppliers/{supplier_id} */
export async function getSupplierById(supplierId: string): Promise<Supplier> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(SUPPLIER_ENDPOINTS.byId(supplierId));

  const parsed = supplierResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Supplier payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeSupplier(parsed.data);
}