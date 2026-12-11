import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

/** `GET/POST /api/v1/settings` type for stock adjustment tags. */
export const ADJUSTMENT_TAG_SETTING_TYPE = DROPDOWN_SETTING_TYPE.adjustmentTag;

/** Default wire values seeded when a company has no adjustment tags yet. */
export const DEFAULT_ADJUSTMENT_TAG_VALUES = ["wastage", "rtv"] as const;

export function formatAdjustmentTagForDisplay(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (normalized === "wastage") return "Wastage";
  if (normalized === "rtv") return "RTV";
  return value.trim();
}

export function normalizeAdjustmentTagWireValue(value: string): string {
  return value.trim().toLowerCase();
}

/** Settings API values with defaults so tag pickers are never empty in the UI. */
export function mergeAdjustmentTagOptions(
  apiValues: readonly string[] | undefined
): string[] {
  const byKey = new Map<string, string>();
  for (const value of DEFAULT_ADJUSTMENT_TAG_VALUES) {
    byKey.set(normalizeAdjustmentTagWireValue(value), value);
  }
  for (const value of apiValues ?? []) {
    const trimmed = value.trim();
    if (trimmed === "") continue;
    byKey.set(normalizeAdjustmentTagWireValue(trimmed), trimmed);
  }
  return [...byKey.values()].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" })
  );
}

export function isReductionAdjustmentTag(value: string): boolean {
  const key = normalizeAdjustmentTagWireValue(value);
  return key === "wastage" || key === "rtv";
}

/** Wastage and RTV are seeded system tags — not editable in settings. */
export function isProtectedAdjustmentTag(value: string): boolean {
  return isReductionAdjustmentTag(value);
}

/** Wastage and RTV only — for lines where stock decreases. */
export function mergeReductionAdjustmentTagOptions(): string[] {
  return [...DEFAULT_ADJUSTMENT_TAG_VALUES].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" })
  );
}

/** Settings tags excluding wastage/RTV — for increases and other non-damage adjustments. */
export function mergeGeneralAdjustmentTagOptions(
  apiValues: readonly string[] | undefined,
  currentValue = ""
): string[] {
  const byKey = new Map<string, string>();
  for (const value of apiValues ?? []) {
    const trimmed = value.trim();
    if (trimmed === "" || isReductionAdjustmentTag(trimmed)) continue;
    byKey.set(normalizeAdjustmentTagWireValue(trimmed), trimmed);
  }
  const trimmedCurrent = currentValue.trim();
  if (
    trimmedCurrent !== "" &&
    !isReductionAdjustmentTag(trimmedCurrent)
  ) {
    byKey.set(
      normalizeAdjustmentTagWireValue(trimmedCurrent),
      trimmedCurrent
    );
  }
  return [...byKey.values()].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" })
  );
}

/** Include line picks so inline-created tags pass client validation before refetch. */
export function mergeAdjustmentTagOptionsForSubmit(
  apiValues: readonly string[] | undefined,
  lineDestinations: readonly (string | null | undefined)[]
): string[] {
  const extras = lineDestinations
    .map((value) => value?.trim() ?? "")
    .filter((value) => value !== "")
    .map(normalizeAdjustmentTagWireValue);
  return mergeAdjustmentTagOptions([...(apiValues ?? []), ...extras]);
}