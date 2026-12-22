import { describe, expect, it } from "vitest";

import { isUnitPriceBelowDlp } from "@/lib/pricing/is-below-dlp";

describe("isUnitPriceBelowDlp", () => {
  it("returns true when unit price is under DLP", () => {
    expect(isUnitPriceBelowDlp("100", "1250")).toBe(true);
  });

  it("returns false when price is empty or at/above DLP", () => {
    expect(isUnitPriceBelowDlp("", "1250")).toBe(false);
    expect(isUnitPriceBelowDlp("1250", "1250")).toBe(false);
    expect(isUnitPriceBelowDlp("1300", "1250")).toBe(false);
  });
});