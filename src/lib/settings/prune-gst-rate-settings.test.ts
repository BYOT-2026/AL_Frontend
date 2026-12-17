import { describe, expect, it } from "vitest";

import {
  isLegacyLeadingZeroGstRateSettingValue,
  planGstRateSettingCleanup,
} from "@/lib/settings/prune-gst-rate-settings";

describe("isLegacyLeadingZeroGstRateSettingValue", () => {
  it("flags leading-zero digit strings", () => {
    expect(isLegacyLeadingZeroGstRateSettingValue("018")).toBe(true);
    expect(isLegacyLeadingZeroGstRateSettingValue("05")).toBe(true);
  });

  it("does not flag canonical digit strings or wire money", () => {
    expect(isLegacyLeadingZeroGstRateSettingValue("18")).toBe(false);
    expect(isLegacyLeadingZeroGstRateSettingValue("0")).toBe(false);
    expect(isLegacyLeadingZeroGstRateSettingValue("18.00")).toBe(false);
  });
});

describe("planGstRateSettingCleanup", () => {
  it("disables legacy 018 when 18 already exists", () => {
    const plan = planGstRateSettingCleanup([
      { id: "a", value: "18.00", status: "active" },
      { id: "b", value: "018", status: "active" },
    ]);
    expect(plan.disableIds).toEqual(["b"]);
    expect(plan.canonicalize).toEqual([]);
  });

  it("canonicalizes a lone legacy 018 row", () => {
    const plan = planGstRateSettingCleanup([
      { id: "only", value: "018", status: "active" },
    ]);
    expect(plan.disableIds).toEqual([]);
    expect(plan.canonicalize).toEqual([{ id: "only", digits: "18" }]);
  });
});