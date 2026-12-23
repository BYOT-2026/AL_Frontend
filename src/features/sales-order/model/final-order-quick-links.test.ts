import { describe, expect, it } from "vitest";

import { finalOrderQuickLinks } from "@/features/sales-order/model/final-order-quick-links";

describe("finalOrderQuickLinks", () => {
  it("links the sales order and other final orders on that order", () => {
    const links = finalOrderQuickLinks({
      salesOrderId: "so-1",
      salesOrderNumber: "so-26-27-001",
      currentFinalOrderId: "fo-1",
      siblingFinalOrders: [
        { id: "fo-1", final_order_number: "fo-26-27-001" },
        { id: "fo-2", final_order_number: "fo-26-27-002" },
      ],
    });

    expect(links.map((link) => link.href)).toEqual([
      "/selling-sales-orders/so-1",
      "/selling-final-orders/fo-2",
    ]);
    expect(links.map((link) => link.label)).toEqual([
      "SO-26-27-001",
      "FO-26-27-002",
    ]);
  });
});
