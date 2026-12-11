import { describe, expect, it } from "vitest";

import {
  isAllowedSettingValue,
  settingValueInputSchema,
} from "@/lib/settings/setting-value";

describe("settingValueInputSchema", () => {
  it("accepts letters, numbers, and spaces", () => {
    expect(settingValueInputSchema.safeParse("Phillips 18").success).toBe(true);
    expect(settingValueInputSchema.safeParse("Nos").success).toBe(true);
    expect(isAllowedSettingValue("12")).toBe(true);
  });

  it("rejects symbols and punctuation", () => {
    for (const value of ["Phillips!", "12%", "a-b", "x.y", "@brand"]) {
      expect(settingValueInputSchema.safeParse(value).success).toBe(false);
      expect(isAllowedSettingValue(value)).toBe(false);
    }
  });
});