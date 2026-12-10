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

export function supplierToFormValues(supplier: Supplier): SupplierFormValues {
  return {
    name: supplier.name,
    gstin: supplier.gstin ?? "",
    address: supplier.address ?? "",
    contact: supplier.contact ?? "",
  };
}

export function toSupplierCreateRequest(
  values: SupplierFormValues
): SupplierCreateRequest {
  return {
    name: values.name.trim(),
    gstin: emptyToNull(values.gstin),
    address: emptyToNull(values.address),
    contact: emptyToNull(values.contact),
  };
}

export function toSupplierUpdateRequest(
  values: SupplierFormValues
): SupplierUpdateRequest {
  return {
    name: values.name.trim(),
    gstin: emptyToNull(values.gstin),
    address: emptyToNull(values.address),
    contact: emptyToNull(values.contact),
  };
}