import { describe, expect, it } from "vitest";

import {
  remainingSalesReturnQtyByItem,
  salesReturnExceedsBilledMessage,
} from "@/features/sales-order/model/sales-order-return-eligibility";

describe("sales return eligibility", () => {
  it("sums billed quantity still left to return", () => {
    const remaining = remainingSalesReturnQtyByItem([
      {
        item_id: "item-1",
        source_kind: "goods",
        qty: "10.000",
        returned_qty: "4.000",
      },
      {
        item_id: "item-1",
        source_kind: "service",
        qty: "1.000",
        returned_qty: "0.000",
      },
    ]);
    expect(remaining.get("item-1")).toBe("6");
  });

  it("names the item when the request is above the billed remainder", () => {
    expect(
      salesReturnExceedsBilledMessage(
        [{ itemId: "item-1", quantity: "50" }],
        [{ value: "item-1", label: "Panel Light" }],
        new Map()
      )
    ).toBe(
      "Cannot return 50 Panel Light. Only 0 units from submitted Final Orders are eligible for return. Draft Final Orders count as billed in the Quantity ledger and must be submitted before you can request a Sales Return."
    );
  });
});
