import { describe, expect, it } from "vitest";

import {
  DEFAULT_ADJUSTMENT_TAG_VALUES,
  formatAdjustmentTagForDisplay,
  isProtectedAdjustmentTag,
  isReductionAdjustmentTag,
  mergeAdjustmentTagOptions,
  mergeAdjustmentTagOptionsForSubmit,
  mergeGeneralAdjustmentTagOptions,
  mergeReductionAdjustmentTagOptions,
} from "@/lib/settings/adjustment-tag-setting";

describe("adjustment tag settings", () => {
  it("formats known default tags", () => {
    expect(DEFAULT_ADJUSTMENT_TAG_VALUES).toEqual(["wastage", "rtv"]);
    expect(formatAdjustmentTagForDisplay("wastage")).toBe("Wastage");
    expect(formatAdjustmentTagForDisplay("rtv")).toBe("RTV");
  });

  it("merges API tags with defaults for pickers", () => {
    expect(mergeAdjustmentTagOptions([])).toEqual(["rtv", "wastage"]);
    expect(mergeAdjustmentTagOptions(["damaged"])).toEqual([
      "damaged",
      "rtv",
      "wastage",
    ]);
  });

  it("splits tags for reduction vs general pickers", () => {
    expect(isReductionAdjustmentTag("wastage")).toBe(true);
    expect(isReductionAdjustmentTag("correction")).toBe(false);
    expect(isProtectedAdjustmentTag("RTV")).toBe(true);
    expect(isProtectedAdjustmentTag("correction")).toBe(false);
    expect(mergeReductionAdjustmentTagOptions()).toEqual(["rtv", "wastage"]);
    expect(mergeGeneralAdjustmentTagOptions(["damaged", "wastage"], "correction")).toEqual([
      "correction",
      "damaged",
    ]);
  });

  it("includes selected line tags for submit validation", () => {
    expect(
      mergeAdjustmentTagOptionsForSubmit([], ["Damaged", null, "  "])
    ).toEqual(["damaged", "rtv", "wastage"]);
  });
});