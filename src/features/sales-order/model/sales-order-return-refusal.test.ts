import { describe, expect, it } from "vitest";

import { salesOrderReturnRefusalMessage } from "@/features/sales-order/model/sales-order-return-refusal";
import { createApiError } from "@/lib/api/errors";

describe("salesOrderReturnRefusalMessage", () => {
  it("names the item and remaining unbilled quantity", () => {
    const error = createApiError({
      category: "conflict",
      status: 409,
      code: "INVALID_STATE",
      message: "The return quantity exceeds the eligible stock.",
      details: [{ item_id: "item-1", unallocated_qty: "10.000" }],
    });
    expect(
      salesOrderReturnRefusalMessage(error, {
        kind: "material_return",
        items: [{ value: "item-1", label: "Panel Light" }],
        lines: [{ itemId: "item-1", quantity: "10" }],
      })
    ).toBe("Cannot return 10 Panel Light; only 0 unbilled units remain.");
  });

  it("names billed units for a sales return", () => {
    const error = createApiError({
      category: "conflict",
      status: 409,
      code: "INVALID_STATE",
      message: "The return quantity exceeds the eligible stock.",
      details: [{ item_id: "item-1", unallocated_qty: "4.000" }],
    });
    expect(
      salesOrderReturnRefusalMessage(error, {
        kind: "sales_return",
        items: [{ value: "item-1", label: "Panel Light" }],
        lines: [{ itemId: "item-1", quantity: "10" }],
      })
    ).toBe(
      "Cannot return 10 Panel Light. Only 6 units from submitted Final Orders are eligible for return. Draft Final Orders count as billed in the Quantity ledger and must be submitted before you can request a Sales Return."
    );
  });
});
