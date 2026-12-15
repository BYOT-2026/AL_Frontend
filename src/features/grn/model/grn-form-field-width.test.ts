import { describe, expect, it } from "vitest";

import { grnFieldWidthCh } from "@/features/grn/model/grn-form-field-width";

describe("grnFieldWidthCh", () => {
  it("uses the longest label plus padding", () => {
    expect(grnFieldWidthCh(["ab", "SIAO-P-22702594"], { floor: 8 })).toBe(
      "17ch"
    );
  });

  it("respects floor and cap", () => {
    expect(grnFieldWidthCh([""], { floor: 12, cap: 20 })).toBe("14ch");
    expect(
      grnFieldWidthCh(["x".repeat(100)], { floor: 8, cap: 24 })
    ).toBe("24ch");
  });
});