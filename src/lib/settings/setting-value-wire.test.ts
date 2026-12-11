import { describe, expect, it } from "vitest";

import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import { settingValueToWire } from "@/lib/settings/setting-value-wire";

describe("settingValueToWire", () => {
  it("lowercases brand settings", () => {
    expect(settingValueToWire(DROPDOWN_SETTING_TYPE.brand, "  Philips  ")).toBe(
      "philips"
    );
  });

  it("leaves other setting types trimmed only", () => {
    expect(settingValueToWire(DROPDOWN_SETTING_TYPE.units, " Nos ")).toBe(
      "Nos"
    );
  });
});