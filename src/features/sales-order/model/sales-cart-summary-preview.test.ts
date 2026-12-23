import { describe, expect, it } from "vitest";

import {
  salesCartSummaryFromDraftRows,
  salesCartSummaryNeedsPreview,
  salesCartSummaryPreview,
} from "@/features/sales-order/model/sales-cart-summary-preview";
import type { SalesCartSummary } from "@/features/sales-order/model/sales-cart";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

const baseSummary: SalesCartSummary = {
  sales_order_value: "1000.00",
  issued_value: "200.00",
  final_order_value: "400.00",
  payment_received: "100.00",
  final_order_outstanding: "300.00",
  fulfilment_progress: "20.00",
  billing_progress: "40.00",
  collection_progress: "25.00",
};

const detail = {
  lines: [
    {
      id: "line-1",
      orderedQty: "10",
      unitPrice: "100.00",
      lineTotal: "1000.00",
    },
  ],
} as unknown as SalesOrderDetail;

describe("salesCartSummaryPreview", () => {
  it("updates sales order value and fulfilment % when qty draft changes", () => {
    const summary = salesCartSummaryPreview({
      base: baseSummary,
      detail,
      drafts: { "line-1": { orderedQty: "20", unitPrice: "100.00" } },
      removedIds: [],
      newLines: [],
    });
    expect(summary.sales_order_value).toBe("2000.00");
    expect(summary.issued_value).toBe("200.00");
    expect(summary.fulfilment_progress).toBe("10.00");
    expect(summary.billing_progress).toBe("20.00");
    expect(summary.collection_progress).toBe("25.00");
  });

  it("excludes removed lines from the total", () => {
    const summary = salesCartSummaryPreview({
      base: baseSummary,
      detail,
      drafts: { "line-1": { orderedQty: "10", unitPrice: "100.00" } },
      removedIds: ["line-1"],
      newLines: [],
    });
    expect(summary.sales_order_value).toBe("0.00");
  });

  it("detects when preview is needed", () => {
    expect(
      salesCartSummaryNeedsPreview(
        detail,
        { "line-1": { orderedQty: "10", unitPrice: "100.00" } },
        [],
        []
      )
    ).toBe(false);
    expect(
      salesCartSummaryNeedsPreview(
        detail,
        { "line-1": { orderedQty: "11", unitPrice: "100.00" } },
        [],
        []
      )
    ).toBe(true);
  });

  it("builds a zero-progress summary from unsaved draft rows", () => {
    expect(
      salesCartSummaryFromDraftRows([
        { itemId: "item-1", orderedQty: "2", unitPrice: "90.00" },
        { itemId: "", orderedQty: "1", unitPrice: "10.00" },
      ])
    ).toEqual({
      sales_order_value: "180.00",
      issued_value: "0.00",
      final_order_value: "0.00",
      payment_received: "0.00",
      final_order_outstanding: "0.00",
      fulfilment_progress: "0.00",
      billing_progress: "0.00",
      collection_progress: "0.00",
    });
  });
});
