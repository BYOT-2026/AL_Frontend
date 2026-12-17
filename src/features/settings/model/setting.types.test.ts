import { describe, expect, it } from "vitest";

import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

import { settingCreateRequestSchema } from "./setting.types";

describe("settingCreateRequestSchema", () => {
  it("still rejects plain setting values with symbols", () => {
    expect(() =>
      settingCreateRequestSchema.parse({
        type: DROPDOWN_SETTING_TYPE.brand,
        value: "Philips@",
        status: "active",
      })
    ).toThrow();
  });
});