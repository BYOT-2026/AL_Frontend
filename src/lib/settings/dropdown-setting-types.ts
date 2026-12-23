/**
 * Setting `type` values that drive in-app dropdowns (`GET /api/v1/settings?type=…`).
 * Add a type here only when product names it — do not guess extra dropdowns.
 */
export const DROPDOWN_SETTING_TYPES = [
  "brand",
  "country",
  "gst_applicability",
  "gst_rate",
  "state",
  "taxability_type",
  "units",
  "adjustment_tag",
  "quotation_split_name",
  "reason_code",
  "ExpenseCategories",
  "GeneralExpenseCategories",
] as const;

export type DropdownSettingType = (typeof DROPDOWN_SETTING_TYPES)[number];

export const DROPDOWN_SETTING_TYPE = {
  brand: "brand",
  country: "country",
  gstApplicability: "gst_applicability",
  gstRate: "gst_rate",
  state: "state",
  taxabilityType: "taxability_type",
  units: "units",
  adjustmentTag: "adjustment_tag",
  quotationSplitName: "quotation_split_name",
  reasonCode: "reason_code",
  expenseCategories: "ExpenseCategories",
  generalExpenseCategories: "GeneralExpenseCategories",
} as const satisfies Record<string, DropdownSettingType>;

export function isDropdownSettingType(
  value: string
): value is DropdownSettingType {
  return (DROPDOWN_SETTING_TYPES as readonly string[]).includes(value);
}

export function dropdownSettingTypeLabel(type: DropdownSettingType): string {
  switch (type) {
    case "brand":
      return "Brand";
    case "country":
      return "Country";
    case "gst_applicability":
      return "GST applicability";
    case "gst_rate":
      return "GST rate";
    case "state":
      return "State";
    case "taxability_type":
      return "Taxability type";
    case "units":
      return "Units";
    case "adjustment_tag":
      return "Adjustment tag";
    case "quotation_split_name":
      return "Quotation Split Name";
    case "reason_code":
      return "Lost Reason code";
    case "ExpenseCategories":
      return "Sale expense category";
    case "GeneralExpenseCategories":
      return "General expense category";
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}
