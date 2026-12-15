import { describe, expect, it } from "vitest";

import { summarizeGrnInvoiceQty } from "@/features/grn/model/grn-invoice-qty-summary";

describe("summarizeGrnInvoiceQty", () => {
  it("separates item counts from quantity totals", () => {
    const summary = summarizeGrnInvoiceQty([
      {
        itemId: "item-1",
        facilityId: "f1",
        qty: "4",
        invoiceQty: "4",
        matchStatus: "matched",
      },
      {
        itemId: "",
        facilityId: "f1",
        qty: "",
        invoiceQty: "10",
        matchStatus: "unmatched",
      },
    ]);

    expect(summary.totalItemCount).toBe(1);
    expect(summary.matchedItemCount).toBe(1);
    expect(summary.unmatchedItemCount).toBe(1);
    expect(summary.invoicedQty).toBe(14);
    expect(summary.inwardQty).toBe(4);
    expect(summary.excludedQty).toBe(10);
  });

  it("counts a user-mapped capture line as matched even when matchStatus lags", () => {
    const summary = summarizeGrnInvoiceQty([
      {
        itemId: "item-1",
        facilityId: "f1",
        qty: "1",
        invoiceQty: "1",
        invoiceLabel: "Part A",
        matchStatus: "unmatched",
      },
      {
        itemId: "",
        facilityId: "f1",
        qty: "",
        invoiceQty: "4",
        invoiceLabel: "Part B",
        matchStatus: "unmatched",
      },
    ]);

    expect(summary.totalItemCount).toBe(1);
    expect(summary.matchedItemCount).toBe(1);
    expect(summary.unmatchedItemCount).toBe(1);
    expect(summary.inwardQty).toBe(1);
    expect(summary.excludedQty).toBe(4);
  });

  it("ignores matchStatus when no invoice OCR fields are present", () => {
    const summary = summarizeGrnInvoiceQty([
      {
        itemId: "item-1",
        facilityId: "f1",
        qty: "3",
        matchStatus: "matched",
      },
    ]);

    expect(summary.totalItemCount).toBe(1);
    expect(summary.matchedItemCount).toBe(0);
    expect(summary.inwardQty).toBe(3);
  });
});