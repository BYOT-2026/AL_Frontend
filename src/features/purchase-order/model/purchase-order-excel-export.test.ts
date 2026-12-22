import { describe, expect, it } from "vitest";

import {
  purchaseOrderExcelExportFilename,
  purchaseOrderExcelRowsFromDraftLines,
} from "@/features/purchase-order/model/purchase-order-excel-export";

describe("purchaseOrderExcelRowsFromDraftLines", () => {
  it("maps item code and PO qty only", () => {
    const rows = purchaseOrderExcelRowsFromDraftLines([
      {
        queueKey: "a",
        purchaseListItemIds: [],
        itemId: "item-1",
        itemCode: "871869967123",
        itemName: "Panel",
        uom: "Nos",
        plant: "INH6",
        requiredQty: 0,
        requestedQty: 0,
        allocatedQty: 0,
        reservedQty: 0,
        pendingQty: 0,
        poQty: "100.000",
      },
    ]);
    expect(rows).toEqual([{ partNumber: "871869967123", quantity: "100" }]);
  });
});

describe("purchaseOrderExcelExportFilename", () => {
  it("builds a safe xlsx filename from PO number", () => {
    expect(purchaseOrderExcelExportFilename("PO-26-27-011")).toBe(
      "PO-26-27-011.xlsx"
    );
  });
});
