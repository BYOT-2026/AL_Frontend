import type { SupplierFormValues } from "@/features/supplier/model/supplier-form.schema";
import { partyCountryForWire } from "@/lib/forms/gst-party-form-validation";
import {
  partyCountryFromApi,
  PARTY_COUNTRY_OTHER,
  PARTY_STATE_OTHER,
} from "@/lib/geo/india";
import {
  supplierGstTypeSchema,
  type Supplier,
  type SupplierCreateRequest,
  type SupplierUpdateRequest,
} from "@/features/supplier/model/supplier.types";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

function gstTypeToWire(
  value: SupplierFormValues["gstType"]
): SupplierCreateRequest["gst_type"] {
  if (!value) return null;
  const parsed = supplierGstTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function supplierToFormValues(supplier: Supplier): SupplierFormValues {
  const gstType =
    supplier.gstType === "regular" || supplier.gstType === "unregistered"
      ? supplier.gstType
      : "";
  return {
    name: supplier.name,
    phone: supplier.phone,
    email: supplier.email ?? "",
    address: supplier.address ?? "",
    gstin: supplier.gstin ?? "",
    state:
      partyCountryFromApi(supplier.country) === PARTY_COUNTRY_OTHER
        ? PARTY_STATE_OTHER
        : (supplier.state ?? ""),
    pincode: supplier.pincode ?? "",
    country: partyCountryFromApi(supplier.country),
    gstType,
    pan: supplier.pan ?? "",
    status: parseMasterActiveDisabledStatus(supplier.status),
  };
}

export function toSupplierCreateRequest(
  values: SupplierFormValues
): SupplierCreateRequest {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: emptyToNull(values.email),
    address: emptyToNull(values.address),
    gstin: emptyToNull(values.gstin),
    state: emptyToNull(values.state),
    pincode: emptyToNull(values.pincode),
    country: partyCountryForWire(values.country),
    gst_type: gstTypeToWire(values.gstType),
    pan: emptyToNull(values.pan),
  };
}

export function toSupplierUpdateRequest(
  values: SupplierFormValues
): SupplierUpdateRequest {
  return {
    ...toSupplierCreateRequest(values),
    status: parseMasterActiveDisabledStatus(values.status),
  };
}