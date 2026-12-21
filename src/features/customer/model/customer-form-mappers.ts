import type { CustomerFormValues } from "@/features/customer/model/customer-form.schema";
import { partyCountryForWire } from "@/lib/forms/gst-party-form-validation";
import {
  partyCountryFromApi,
  PARTY_COUNTRY_OTHER,
  PARTY_STATE_OTHER,
} from "@/lib/geo/india";
import {
  customerGstTypeSchema,
  type Customer,
  type CustomerCreateRequest,
  type CustomerUpdateRequest,
} from "@/features/customer/model/customer.types";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

function gstTypeToWire(
  value: CustomerFormValues["gstType"]
): CustomerCreateRequest["gst_type"] {
  if (!value) return null;
  const parsed = customerGstTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function customerToFormValues(customer: Customer): CustomerFormValues {
  const gstType =
    customer.gstType === "regular" || customer.gstType === "unregistered"
      ? customer.gstType
      : "";
  return {
    name: customer.name,
    phone: customer.phone,
    email: customer.email ?? "",
    address: customer.address ?? "",
    gstin: customer.gstin ?? "",
    state:
      partyCountryFromApi(customer.country) === PARTY_COUNTRY_OTHER
        ? PARTY_STATE_OTHER
        : (customer.state ?? ""),
    pincode: customer.pincode ?? "",
    country: partyCountryFromApi(customer.country),
    gstType,
    pan: customer.pan ?? "",
    status: parseMasterActiveDisabledStatus(customer.status),
  };
}

export function toCustomerCreateRequest(
  values: CustomerFormValues
): CustomerCreateRequest {
  const leadId = values.leadId?.trim() ?? "";
  return {
    ...(leadId ? { lead_id: leadId } : {}),
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: emptyToNull(values.email),
    address: values.address?.trim() ?? "",
    gstin: emptyToNull(values.gstin),
    state: emptyToNull(values.state),
    pincode: emptyToNull(values.pincode),
    country: partyCountryForWire(values.country),
    gst_type: gstTypeToWire(values.gstType),
    pan: emptyToNull(values.pan),
  };
}

export function toCustomerUpdateRequest(
  values: CustomerFormValues
): CustomerUpdateRequest {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: emptyToNull(values.email),
    address: values.address?.trim() ?? "",
    gstin: emptyToNull(values.gstin),
    state: emptyToNull(values.state),
    pincode: emptyToNull(values.pincode),
    country: partyCountryForWire(values.country),
    gst_type: gstTypeToWire(values.gstType),
    pan: emptyToNull(values.pan),
    status: values.status,
  };
}