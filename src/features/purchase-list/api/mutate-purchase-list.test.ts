import { describe, expect, it } from "vitest";

import { purchaseListManualRowCreateWire } from "@/features/purchase-list/api/mutate-purchase-list";

describe("purchaseListManualRowCreateWire", () => {
  it("sends Manual source_type and defaults for a blank row", () => {
    expect(purchaseListManualRowCreateWire()).toEqual({
      source_type: "Manual",
      requested_qty: "0",
      plant: "",
    });
  });

  it("includes item_id and qty when provided", () => {
    expect(
      purchaseListManualRowCreateWire({
        itemId: "11111111-1111-4111-8111-111111111111",
        requestedQty: "3",
        plant: "INH6",
      })
    ).toEqual({
      source_type: "Manual",
      item_id: "11111111-1111-4111-8111-111111111111",
      requested_qty: "3",
      plant: "INH6",
    });
  });
});