import { describe, expect, it } from "vitest";

import { salesOrderLineAmountPreview } from "@/features/sales-order/model/sales-order-line-amount-preview";

describe("salesOrderLineAmountPreview", () => {
  it("multiplies ordered qty and unit price for display", () => {
    expect(salesOrderLineAmountPreview("10", "1000")).toBe("₹10,000.00");
  });

  it("returns em dash when inputs are incomplete", () => {
    expect(salesOrderLineAmountPreview("", "100")).toBe("—");
    expect(salesOrderLineAmountPreview("2", "")).toBe("—");
  });
});