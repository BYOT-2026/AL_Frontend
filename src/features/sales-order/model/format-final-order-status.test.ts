import { describe, expect, it } from "vitest";

import {
  finalOrderListActionLabel,
  formatFinalOrderStatusLabel,
  isFinalOrderBilledStatus,
} from "@/features/sales-order/model/format-final-order-status";

describe("formatFinalOrderStatusLabel", () => {
  it("renames draft to Billed and submitted to Invoiced", () => {
    expect(formatFinalOrderStatusLabel("draft")).toBe("Billed");
    expect(formatFinalOrderStatusLabel("submitted")).toBe("Invoiced");
  });
});

describe("isFinalOrderBilledStatus", () => {
  it("treats the API draft status as the billed stage", () => {
    expect(isFinalOrderBilledStatus("draft")).toBe(true);
    expect(isFinalOrderBilledStatus("submitted")).toBe(false);
  });
});

describe("finalOrderListActionLabel", () => {
  it("uses Tag for billed orders and View for invoiced orders", () => {
    expect(finalOrderListActionLabel("draft")).toBe("Tag");
    expect(finalOrderListActionLabel("submitted")).toBe("View");
  });
});
