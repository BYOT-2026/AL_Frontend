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

/** Omit null patches so toggling status does not send a wall of `null` optional fields. */
function supplierPatchWireBody(
  payload: SupplierUpdateRequest
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value != null)
  );
}

export async function updateSupplierById(
  supplierId: string,
  body: SupplierUpdateRequest
): Promise<Supplier> {
  const payload = supplierUpdateRequestSchema.parse(body);
  const wireBody = supplierPatchWireBody(payload);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    SUPPLIER_ENDPOINTS.byId(supplierId),
    wireBody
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
  if (
    payload.status != null &&
    (parsed.data.status == null || parsed.data.status === "")
  ) {
    return { ...supplier, status: payload.status };
  }
  return supplier;
}