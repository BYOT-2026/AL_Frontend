import { describe, expect, it } from "vitest";

import {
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