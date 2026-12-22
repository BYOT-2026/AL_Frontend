import { describe, expect, it } from "vitest";

import {
  normalizePurchaseQueueItem,
  purchaseListItemsResponseSchema,
} from "@/features/purchase-list/model/purchase-list.types";

describe("purchase queue display rules", () => {
  it("keeps quantity fields as strings from the API", () => {
    const item = normalizePurchaseQueueItem({
      queue_key: "item|Nos|Plant A",
      item_id: "item-1",
      uom: "Nos",
      plant: "Plant A",
      required_qty: "4.000000",
      requested_qty: "4.000000",
      allocated_qty: "1.000000",
      reserved_qty: "0.000000",
      pending_qty: "3.000000",
      purchase_list_item_ids: ["row-1"],
      sales_orders: [],
    });

    expect(item.pendingQty).toBe("3.000000");
    expect(item.requiredQty).toBe("4.000000");
    expect(item.plant).toBe("Plant A");
  });

  it("accepts submitted rows whose outstanding and available quantities are null", () => {
    const parsed = purchaseListItemsResponseSchema.parse({
      items: [
        {
          id: "row-1",
          item_id: "item-1",
          item_code: "SKU",
          item_name: "Panel",
          uom: "Nos",
          source_type: "Sales Order",
          state: "Submitted",
          required_qty: "2.000000",
          requested_qty: "2.000000",
          plant: "",
          outstanding_so_qty: null,
          available_stock: null,
          customer_name: "Acme",
          sales_executive_name: "Alex",
          sales_orders: [
            {
              id: "11111111-1111-4111-8111-111111111111",
              sales_order_number: "SO-0001",
              customer_name: "Acme",
              sales_executive_name: "Alex",
            },
          ],
        },
      ],
    });
    expect(parsed.items[0]?.outstanding_so_qty).toBeNull();
  });

  it("normalizes manual draft rows with created_by_name from the API", () => {
    const parsed = purchaseListItemsResponseSchema.parse({
      items: [
        {
          id: "22222222-2222-4222-8222-222222222222",
          item_id: null,
          item_code: null,
          item_name: null,
          uom: "",
          source_type: "Manual",
          state: "Draft",
          required_qty: "0.000000",
          requested_qty: "0.000000",
          plant: "",
          created_by_name: "Alex Owner",
        },
      ],
    });
    const item = parsed.items[0];
    expect(item?.created_by_name).toBe("Alex Owner");
    expect(item?.source_type).toBe("Manual");
  });
});
