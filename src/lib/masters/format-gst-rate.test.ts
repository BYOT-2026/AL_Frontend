import { describe, expect, it } from "vitest";

import {
  compareGstRatesForDisplaySort,
  formatGstRateForDisplay,
  gstRateToWire,
} from "@/lib/masters/format-gst-rate";

describe("formatGstRateForDisplay", () => {
  it("delegates to catalog money display formatter", () => {
    expect(formatGstRateForDisplay("18.00")).toBe("18");
  });
});

describe("gstRateToWire", () => {
  it("delegates to catalog money wire formatter", () => {
    expect(gstRateToWire("18")).toBe("18.00");
  });
});

describe("compareGstRatesForDisplaySort", () => {
  it("sorts rates numerically ascending", () => {
    const sorted = ["18", "0", "40", "5"].sort(compareGstRatesForDisplaySort);
    expect(sorted).toEqual(["0", "5", "18", "40"]);
  });
});