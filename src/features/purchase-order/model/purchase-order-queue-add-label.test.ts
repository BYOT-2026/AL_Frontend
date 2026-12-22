import { describe, expect, it } from "vitest";

import {
  purchaseOrderQueueAddOptionLabel,
  PURCHASE_ORDER_QUEUE_ADD_PLACEHOLDER,
} from "@/features/purchase-order/model/purchase-order-queue-add-label";
import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";

const row: PurchaseQueueItem = {
  queueKey: "a|Nos|INH6",
  itemId: "item-1",
  itemCode: "PL-1",
  itemName: "Panel Light",
  uom: "Nos",
  plant: "",
  requiredQty: "10",
  requestedQty: "10",
  allocatedQty: "0",
  reservedQty: "0",
  pendingQty: "190.000000",
  purchaseListItemIds: [],
  salesOrders: [],
};

describe("purchaseOrderQueueAddOptionLabel", () => {
  it("formats like the reference purchase-order new screen", () => {
    expect(purchaseOrderQueueAddOptionLabel(row)).toBe(
      "Panel Light (— · Pending: 190)"
    );
    expect(PURCHASE_ORDER_QUEUE_ADD_PLACEHOLDER).toBe(
      "Add item from Purchase Queue..."
    );
  });
});