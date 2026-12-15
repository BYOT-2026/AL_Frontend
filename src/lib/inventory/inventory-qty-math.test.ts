import { describe, expect, it } from "vitest";

import {
  isPositiveInventoryQty,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";

describe("isPositiveInventoryQty", () => {
  it("rejects zero and empty", () => {
    expect(isPositiveInventoryQty("")).toBe(false);
    expect(isPositiveInventoryQty("0")).toBe(false);
    expect(isPositiveInventoryQty("0.000")).toBe(false);
  });

  it("accepts positive wire qty", () => {
    expect(isPositiveInventoryQty("1")).toBe(true);
    expect(isPositiveInventoryQty("0.5")).toBe(true);
  });
});

describe("sumInventoryQtyStrings", () => {
  it("sums without floating-point rounding", () => {
    const huge = "9999999999999999999";
    expect(sumInventoryQtyStrings([huge])).toBe(huge);
    expect(sumInventoryQtyStrings(["1", "2.5"])).toBe("3.5");
  });
});