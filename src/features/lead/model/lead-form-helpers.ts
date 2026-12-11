import type { LeadFormValues } from "@/features/lead/model/lead-form.schema";
import { DEFAULT_COUNTRY } from "@/lib/geo/india";

export function leadFormHasOptionalValues(values: LeadFormValues): boolean {
  const country = values.country?.trim() ?? "";
  const hasCountry =
    country !== "" && country !== DEFAULT_COUNTRY;

  return Boolean(
    values.email?.trim() ||
      values.address?.trim() ||
      values.gstin?.trim() ||
      values.state?.trim() ||
      values.pincode?.trim() ||
      hasCountry ||
      values.gstType ||
      values.pan?.trim()
  );
}