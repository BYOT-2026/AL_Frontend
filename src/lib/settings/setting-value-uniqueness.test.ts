import { describe, expect, it } from "vitest";

import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import {
  normalizeSettingValueKey,
  settingValueDuplicateAmong,
} from "@/lib/settings/setting-value-uniqueness";

describe("normalizeSettingValueKey", () => {
  it("canonicalizes GST rates on the wire", () => {
    expect(
      normalizeSettingValueKey(DROPDOWN_SETTING_TYPE.gstRate, "18")
    ).toBe("18.00");
    expect(
      normalizeSettingValueKey(DROPDOWN_SETTING_TYPE.gstRate, "18.00")
    ).toBe("18.00");
    expect(
      normalizeSettingValueKey(DROPDOWN_SETTING_TYPE.gstRate, "018")
    ).toBe("18.00");
  });
});

describe("settingValueDuplicateAmong", () => {
  it("detects duplicate GST rate by normalized wire value", () => {
    const items = [
      { id: "a", value: "18.00" },
      { id: "b", value: "5.00" },
    ];
    expect(
      settingValueDuplicateAmong(items, DROPDOWN_SETTING_TYPE.gstRate, "18")
    ).toBe(true);
    expect(
      settingValueDuplicateAmong(items, DROPDOWN_SETTING_TYPE.gstRate, "018")
    ).toBe(true);
    expect(
      settingValueDuplicateAmong(items, DROPDOWN_SETTING_TYPE.gstRate, "40")
    ).toBe(false);
  });

  it("ignores the row being edited", () => {
    const items = [{ id: "a", value: "18.00" }];
    expect(
      settingValueDuplicateAmong(items, DROPDOWN_SETTING_TYPE.gstRate, "18", {
        excludeId: "a",
      })
    ).toBe(false);
  });
});