import type { LeadFormValues } from "@/features/lead/model/lead-form.schema";
import { partyCountryForWire } from "@/lib/forms/gst-party-form-validation";
import {
  partyCountryFromApi,
  PARTY_COUNTRY_OTHER,
  PARTY_STATE_OTHER,
} from "@/lib/geo/india";
import {
  leadGstTypeSchema,
  type Lead,
  type LeadCreateRequest,
  type LeadUpdateRequest,
} from "@/features/lead/model/lead.types";

function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

function countryToWire(values: LeadFormValues): string | null {
  const trimmed = values.country?.trim() ?? "";
  if (!trimmed) {
    return null;
  }
  return partyCountryForWire(trimmed);
}

function gstTypeToWire(
  value: LeadFormValues["gstType"]
): LeadCreateRequest["gst_type"] {
  if (!value) return null;
  const parsed = leadGstTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function leadToFormValues(lead: Lead): LeadFormValues {
  const gstType =
    lead.gstType === "regular" || lead.gstType === "unregistered"
      ? lead.gstType
      : "";
  return {
    name: lead.name,
    phone: lead.phone,
    email: lead.email ?? "",
    address: lead.address ?? "",
    gstin: lead.gstin ?? "",
    state:
      partyCountryFromApi(lead.country) === PARTY_COUNTRY_OTHER
        ? PARTY_STATE_OTHER
        : (lead.state ?? ""),
    pincode: lead.pincode ?? "",
    country: partyCountryFromApi(lead.country),
    gstType,
    pan: lead.pan ?? "",
  };
}

export function toLeadCreateRequest(values: LeadFormValues): LeadCreateRequest {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: emptyToNull(values.email),
    address: emptyToNull(values.address),
    gstin: emptyToNull(values.gstin),
    state: emptyToNull(values.state),
    pincode: emptyToNull(values.pincode),
    country: countryToWire(values),
    gst_type: gstTypeToWire(values.gstType),
    pan: emptyToNull(values.pan),
  };
}

export function toLeadUpdateRequest(values: LeadFormValues): LeadUpdateRequest {
  return toLeadCreateRequest(values);
}