import { describe, expect, it } from "vitest";

import {
  DROPDOWN_SETTING_TYPES,
  dropdownSettingTypeLabel,
  isDropdownSettingType,
} from "@/lib/settings/dropdown-setting-types";

describe("dropdownSettingTypeLabel", () => {
  it("labels configured types", () => {
    expect(DROPDOWN_SETTING_TYPES).toEqual([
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
    ]);
    expect(dropdownSettingTypeLabel("brand")).toBe("Brand");
    expect(dropdownSettingTypeLabel("country")).toBe("Country");
    expect(dropdownSettingTypeLabel("gst_applicability")).toBe(
      "GST applicability"
    );
    expect(dropdownSettingTypeLabel("gst_rate")).toBe("GST rate");
    expect(dropdownSettingTypeLabel("state")).toBe("State");
    expect(dropdownSettingTypeLabel("taxability_type")).toBe("Taxability type");
    expect(dropdownSettingTypeLabel("units")).toBe("Units");
    expect(dropdownSettingTypeLabel("adjustment_tag")).toBe("Adjustment tag");
    expect(dropdownSettingTypeLabel("quotation_split_name")).toBe(
      "Quotation Split Name"
    );
    expect(dropdownSettingTypeLabel("reason_code")).toBe("Lost Reason code");
    expect(dropdownSettingTypeLabel("ExpenseCategories")).toBe(
      "Sale expense category"
    );
    expect(dropdownSettingTypeLabel("GeneralExpenseCategories")).toBe(
      "General expense category"
    );
  });

  it("narrows known type strings", () => {
    expect(isDropdownSettingType("units")).toBe(true);
    expect(isDropdownSettingType("ExpenseCategories")).toBe(true);
    expect(isDropdownSettingType("GeneralExpenseCategories")).toBe(true);
    expect(isDropdownSettingType("unknown")).toBe(false);
  });
});
