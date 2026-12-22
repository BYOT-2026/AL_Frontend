import { describe, expect, it } from "vitest";

import {
  applyPurchaseListDraftOverlay,
  purchaseListDraftPatchForApi,
  purchaseListDraftHasPendingChanges,
} from "@/features/purchase-list/model/purchase-list-draft-patch";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

const baseRow: PurchaseListItem = {
  id: "row-1",
  itemId: "item-a",
  itemCode: "CODE",
  itemName: "Widget",
  uom: "Nos",
  sourceType: "Manual",
  state: "Draft",
  requiredQty: "10.000",
  requestedQty: "5.000",
  plant: "INH6",
  allocatedQty: "0.000",
  pendingQty: "0.000",
  reservedQty: "0.000",
  cancelledQty: "0.000",
  reconciledQty: "0.000",
  outstandingSoQty: "0.000",
  availableStock: "0.000",
  itemStatus: null,
  batchNo: null,
  submittedAt: null,
  manuallyEdited: false,
  customerName: null,
  salesExecutiveName: null,
  createdByName: null,
  salesOrders: [],
  poAllocations: [],
};

describe("purchase-list-draft-patch", () => {
  it("overlays pending plant and request qty on draft rows", () => {
    const pending = new Map([
      ["row-1", { plant: "INSB", requestedQty: "8" }],
    ]);
    const [row] = applyPurchaseListDraftOverlay([baseRow], pending);
    expect(row.plant).toBe("INSB");
    expect(row.requestedQty).toBe("8");
  });

  it("builds wire patches only for changed fields", () => {
    expect(
      purchaseListDraftPatchForApi(baseRow, { plant: "INH6" })
    ).toBeNull();
    expect(
      purchaseListDraftPatchForApi(baseRow, { plant: "INSB" })
    ).toEqual({ plant: "INSB" });
  });

  it("detects when pending map has unsaved edits", () => {
    const pending = new Map([["row-1", { plant: "INSB" }]]);
    expect(purchaseListDraftHasPendingChanges([baseRow], pending)).toBe(true);
    expect(
      purchaseListDraftHasPendingChanges(
        [baseRow],
        new Map([["row-1", { plant: "INH6" }]])
      )
    ).toBe(false);
  });
});