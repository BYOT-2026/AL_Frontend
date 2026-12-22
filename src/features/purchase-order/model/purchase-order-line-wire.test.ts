import { describe, expect, it } from "vitest";

import { purchaseOrderLineToWireBody } from "@/features/purchase-order/model/purchase-order-line-wire";

describe("purchaseOrderLineToWireBody", () => {
  it("sends only PurchaseOrderLineRequest fields", () => {
    const body = purchaseOrderLineToWireBody({
      itemId: "11111111-1111-4111-8111-111111111111",
      poQty: "4",
      plant: "INH6",
      requiredQty: "10",
      queueKey: "item|Nos|INH6",
      purchaseListItemIds: ["22222222-2222-4222-8222-222222222222"],
    });

    expect(body).toEqual({
      item_id: "11111111-1111-4111-8111-111111111111",
      po_qty: "4",
      required_qty: "10",
      rate: "0",
      discount_pct: "0",
      tax_pct: "0",
      plant: "INH6",
    });
    expect(body).not.toHaveProperty("queue_key");
    expect(body).not.toHaveProperty("purchase_list_item_ids");
  });
});