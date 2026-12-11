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
      "gst_rate",
      "units",
      "adjustment_tag",
    ]);
    expect(dropdownSettingTypeLabel("brand")).toBe("Brand");
    expect(dropdownSettingTypeLabel("gst_rate")).toBe("GST rate");
    expect(dropdownSettingTypeLabel("units")).toBe("Units");
    expect(dropdownSettingTypeLabel("adjustment_tag")).toBe("Adjustment tag");
  });

  it("narrows known type strings", () => {
    expect(isDropdownSettingType("units")).toBe(true);
    expect(isDropdownSettingType("unknown")).toBe(false);
  });
});