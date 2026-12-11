import { describe, expect, it } from "vitest";

import {
  DROPDOWN_SETTING_TYPES,
  dropdownSettingTypeLabel,
  isDropdownSettingType,
} from "@/lib/settings/dropdown-setting-types";

describe("dropdownSettingTypeLabel", () => {
  it("labels configured types", () => {
    expect(DROPDOWN_SETTING_TYPES).toEqual(["brand", "gst_rate", "units"]);
    expect(dropdownSettingTypeLabel("brand")).toBe("Brand");
    expect(dropdownSettingTypeLabel("gst_rate")).toBe("GST rate");
    expect(dropdownSettingTypeLabel("units")).toBe("Units");
  });

  it("narrows known type strings", () => {
    expect(isDropdownSettingType("units")).toBe(true);
    expect(isDropdownSettingType("unknown")).toBe(false);
  });
});