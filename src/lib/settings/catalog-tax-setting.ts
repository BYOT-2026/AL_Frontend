import { capitalizeWords } from "@/lib/capitalize-words";
import {
  catalogGstApplicabilitySchema,
  catalogTaxabilityTypeSchema,
} from "@/lib/masters/catalog-sku-api.schema";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

export const GST_APPLICABILITY_SETTING_TYPE = DROPDOWN_SETTING_TYPE.gstApplicability;
export const TAXABILITY_TYPE_SETTING_TYPE = DROPDOWN_SETTING_TYPE.taxabilityType;

/** Former hardcoded GST applicability options (wire values). */
export const DEFAULT_GST_APPLICABILITY_SETTING_VALUES: readonly string[] =
  catalogGstApplicabilitySchema.options;

/** Former hardcoded taxability type options (wire values). */
export const DEFAULT_TAXABILITY_TYPE_SETTING_VALUES: readonly string[] =
  catalogTaxabilityTypeSchema.options;

export function formatGstApplicabilityForDisplay(value: string): string {
  return capitalizeWords(value);
}

export function formatTaxabilityTypeForDisplay(value: string): string {
  return capitalizeWords(value);
}