import type { TempItemFormValues } from "@/features/temp-item/model/temp-item-form.schema";

export function tempItemFormHasMediaValues(values: TempItemFormValues): boolean {
  return Boolean(
    values.description?.trim() ||
      values.imageUrl?.trim() ||
      values.imageFile
  );
}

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

const MEDIA_FIELD_KEYS = ["description", "imageFile", "imageUrl"] as const;

export function tempItemFormHasOptionalFieldErrors(
  errors: Record<string, { message?: string } | undefined>
): boolean {
  return OPTIONAL_FIELD_KEYS.some((key) => errors[key]?.message);
}

export function tempItemFormHasMediaFieldErrors(
  errors: Record<string, { message?: string } | undefined>
): boolean {
  return MEDIA_FIELD_KEYS.some((key) => errors[key]?.message);
}

export function tempItemFormHasAdditionalSectionValues(
  values: TempItemFormValues
): boolean {
  return (
    tempItemFormHasOptionalValues(values) || tempItemFormHasMediaValues(values)
  );
}

export function tempItemFormHasAdditionalSectionFieldErrors(
  errors: Record<string, { message?: string } | undefined>
): boolean {
  return (
    tempItemFormHasOptionalFieldErrors(errors) ||
    tempItemFormHasMediaFieldErrors(errors)
  );
}