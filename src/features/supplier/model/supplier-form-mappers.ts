import type { SupplierFormValues } from "@/features/supplier/model/supplier-form.schema";
import type {
  Supplier,
  SupplierCreateRequest,
  SupplierUpdateRequest,
} from "@/features/supplier/model/supplier.types";

function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

/**
 * Maps API supplier → form. Wire shape has single `contact` and `address` until
 * the API adds dedicated contact/mobile and billing/shipping fields.
 */
export function supplierToFormValues(supplier: Supplier): SupplierFormValues {
  return {
    name: supplier.name,
    contactName: supplier.contact ?? "",
    mobileNumber: "",
    gstin: supplier.gstin ?? "",
    address: supplier.address ?? "",
  };
}

/** Maps form → POST/PATCH body (Phase 1 OpenAPI `SupplierCreateRequest`). */
export function toSupplierCreateRequest(
  values: SupplierFormValues
): SupplierCreateRequest {
  const contactLine = [values.contactName.trim(), values.mobileNumber.trim()]
    .filter(Boolean)
    .join(" · ");

  return {
    name: values.name.trim(),
    gstin: emptyToNull(values.gstin),
    address: emptyToNull(values.address),
    contact: contactLine === "" ? null : contactLine,
  };
}

export function toSupplierUpdateRequest(
  values: SupplierFormValues
): SupplierUpdateRequest {
  return toSupplierCreateRequest(values);
}