import type { TempItemFormValues } from "@/features/temp-item/model/temp-item-form.schema";

export function tempItemFormHasOptionalValues(values: TempItemFormValues): boolean {
  return Boolean(
    values.brand?.trim() ||
      values.skuCode?.trim() ||
      values.hsn?.trim() ||
      values.gstRate?.trim() ||
      values.gstApplicability ||
      values.taxabilityType ||
      values.dlp?.trim()
  );
}

const OPTIONAL_FIELD_KEYS = [
  "brand",
  "skuCode",
  "hsn",
  "gstRate",
  "gstApplicability",
  "taxabilityType",
  "dlp",
] as const;

export function tempItemFormHasOptionalFieldErrors(
  errors: Record<string, { message?: string } | undefined>
): boolean {
  return OPTIONAL_FIELD_KEYS.some((key) => errors[key]?.message);
}