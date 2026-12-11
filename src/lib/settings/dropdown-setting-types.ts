/**
 * Setting `type` values that drive in-app dropdowns (`GET /api/v1/settings?type=…`).
 * Add a type here only when product names it — do not guess extra dropdowns.
 */
export const DROPDOWN_SETTING_TYPES = [
  "brand",
  "gst_rate",
  "units",
  "adjustment_tag",
] as const;

export type DropdownSettingType = (typeof DROPDOWN_SETTING_TYPES)[number];

export const DROPDOWN_SETTING_TYPE = {
  brand: "brand",
  gstRate: "gst_rate",
  units: "units",
  adjustmentTag: "adjustment_tag",
} as const satisfies Record<string, DropdownSettingType>;

export function isDropdownSettingType(value: string): value is DropdownSettingType {
  return (DROPDOWN_SETTING_TYPES as readonly string[]).includes(value);
}

export function dropdownSettingTypeLabel(type: DropdownSettingType): string {
  switch (type) {
    case "brand":
      return "Brand";
    case "gst_rate":
      return "GST rate";
    case "units":
      return "Units";
    case "adjustment_tag":
      return "Adjustment tag";
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}