import type { CustomerFormValues } from "@/features/customer/model/customer-form.schema";
import type { Lead } from "@/features/lead/model/lead.types";
import {
  partyCountryFromApi,
  PARTY_COUNTRY_OTHER,
  PARTY_STATE_OTHER,
} from "@/lib/geo/india";

export function leadToCustomerFormValues(lead: Lead): CustomerFormValues {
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
    status: "active",
    leadId: lead.id,
  };
}