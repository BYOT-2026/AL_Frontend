import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

/** `GET/POST /api/v1/settings` type for quotation line split names. */
export const QUOTATION_SPLIT_NAME_SETTING_TYPE =
  DROPDOWN_SETTING_TYPE.quotationSplitName;

export const DEFAULT_QUOTATION_SPLIT_NAME_VALUES = [
  "Kitchen",
  "Living Room",
  "Dining",
] as const;

export function formatQuotationSplitNameForDisplay(value: string): string {
  return value.trim();
}