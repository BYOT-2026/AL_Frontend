import { describe, expect, it } from "vitest";

import {
  createManualPurchaseOrderDraftLine,
  isManualPurchaseOrderDraftLine,
  purchaseOrderCreateDraftFromQueueKeys,
  purchaseOrderDraftLineFromQueue,
} from "@/features/purchase-order/model/purchase-order-create-draft";
import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";

const queueRow: PurchaseQueueItem = {
  queueKey: "a|Nos|INH6",
  itemId: "11111111-1111-4111-8111-111111111111",
  itemCode: "SKU-1",
  itemName: "Panel",
  uom: "Nos",
  plant: "INH6",
  requiredQty: "4.000",
  requestedQty: "4.000",
  allocatedQty: "1.000",
  reservedQty: "0.500",
  pendingQty: "2.500",
  purchaseListItemIds: ["pl-1"],
  salesOrders: [],
};

describe("purchaseOrderCreateDraftFromQueueKeys", () => {
  it("maps selected queue rows and defaults PO qty to pending", () => {
    const lines = purchaseOrderCreateDraftFromQueueKeys([queueRow], [
      queueRow.queueKey,
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.poQty).toBe("2.5");
    expect(lines[0]?.pendingQty).toBe(2.5);
  });

  it("builds a draft line with breakdown numbers", () => {
    const line = purchaseOrderDraftLineFromQueue(queueRow);
    expect(line.requiredQty).toBe(4);
    expect(line.itemCode).toBe("SKU-1");
  });
});

describe("manual purchase order draft lines", () => {
  it("creates an empty manual row with a stable manual queue key", () => {
    const line = createManualPurchaseOrderDraftLine();
    expect(isManualPurchaseOrderDraftLine(line)).toBe(true);
    expect(line.itemId).toBe("");
    expect(line.poQty).toBe("1");
  });
});