import { describe, expect, it } from "vitest";

import {
  formatInventoryDeferredQtyForDisplay,
  formatSignedInventoryQtyForDisplay,
} from "@/lib/inventory/format-inventory-qty";

describe("formatSignedInventoryQtyForDisplay", () => {
  it("prefixes positive deltas with +", () => {
    expect(formatSignedInventoryQtyForDisplay("2")).toBe("+2");
    expect(formatSignedInventoryQtyForDisplay("-2")).toBe("-2");
    expect(formatSignedInventoryQtyForDisplay("0")).toBe("0");
    expect(formatSignedInventoryQtyForDisplay("2.000")).toBe("+2");
  });
});

describe("formatInventoryDeferredQtyForDisplay", () => {
  it("formats signed deferred qty for display", () => {
    expect(formatInventoryDeferredQtyForDisplay("12", "10")).toBe("+2");
    expect(formatInventoryDeferredQtyForDisplay("8", "10")).toBe("-2");
    expect(formatInventoryDeferredQtyForDisplay("10", "10")).toBe("0");
    expect(formatInventoryDeferredQtyForDisplay("", "10")).toBe("—");
  });
});