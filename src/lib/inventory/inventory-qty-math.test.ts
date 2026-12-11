import { describe, expect, it } from "vitest";

import {
  inventoryQtyAfterDeduction,
  inventoryQtyDelta,
  isZeroInventoryQty,
  sanitizePositiveInventoryQtyInput,
  wouldDeductionMakeOnHandNegative,
} from "@/lib/inventory/inventory-qty-math";

describe("inventoryQtyDelta", () => {
  it("subtracts system from actual", () => {
    expect(inventoryQtyDelta("10", "7")).toBe("3");
    expect(inventoryQtyDelta("7.5", "10")).toBe("-2.5");
    expect(inventoryQtyDelta("4.125", "4.000")).toBe("0.125");
  });

  it("detects zero delta", () => {
    expect(isZeroInventoryQty("0")).toBe(true);
    expect(isZeroInventoryQty("0.000")).toBe(true);
    expect(inventoryQtyDelta("5", "5")).toBe("0");
  });

  it("accepts numeric wire quantities and ignores invalid inputs", () => {
    expect(inventoryQtyDelta("12", 10)).toBe("2");
    expect(isZeroInventoryQty(false as unknown as string)).toBe(false);
    expect(inventoryQtyDelta("x", "1")).toBe(null);
  });
});

describe("inventoryQtyAfterDeduction", () => {
  it("subtracts transfer qty from on hand", () => {
    expect(inventoryQtyAfterDeduction("10", "3")).toBe("7");
    expect(inventoryQtyAfterDeduction("4.5", "4.5")).toBe("0");
    expect(inventoryQtyAfterDeduction("2", "3")).toBe("-1");
  });

  it("flags negative remaining", () => {
    expect(wouldDeductionMakeOnHandNegative("5", "5")).toBe(false);
    expect(wouldDeductionMakeOnHandNegative("5", "6")).toBe(true);
    expect(wouldDeductionMakeOnHandNegative("4.001", "4")).toBe(false);
  });
});

describe("sanitizePositiveInventoryQtyInput", () => {
  it("removes minus and non-numeric characters", () => {
    expect(sanitizePositiveInventoryQtyInput("-12.5")).toBe("12.5");
    expect(sanitizePositiveInventoryQtyInput("abc3.12x")).toBe("3.12");
  });
});