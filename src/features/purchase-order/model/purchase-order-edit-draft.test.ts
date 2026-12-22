import { describe, expect, it } from "vitest";

import {
  purchaseOrderEditDraftFromDetail,
  purchaseOrderEditDraftIsDirty,
} from "@/features/purchase-order/model/purchase-order-edit-draft";
import type { PurchaseOrderDetail } from "@/features/purchase-order/model/purchase-order.types";

const detail: PurchaseOrderDetail = {
  id: "po-1",
  poNo: "po-26-27-001",
  supplierId: "sup-1",
  supplierName: "Acme",
  poDate: "2026-12-21",
  status: "Draft",
  plant: "",
  notes: "Initial note",
  lines: [
    {
      id: "line-1",
      itemId: "item-1",
      itemCode: "X",
      itemName: "Panel",
      uom: "Nos",
      requiredQty: "10",
      poQty: "4.000",
      rate: "0",
      discountPct: "0",
      taxPct: "0",
      plant: "",
    },
  ],
  remarks: [],
};

describe("purchaseOrderEditDraft", () => {
  it("tracks dirty supplier and line qty", () => {
    const baseline = purchaseOrderEditDraftFromDetail(detail, []);
    expect(purchaseOrderEditDraftIsDirty(baseline, baseline)).toBe(false);
    expect(
      purchaseOrderEditDraftIsDirty(baseline, {
        ...baseline,
        supplierId: "sup-2",
      })
    ).toBe(true);
    expect(
      purchaseOrderEditDraftIsDirty(baseline, {
        ...baseline,
        lines: [{ ...baseline.lines[0]!, poQty: "5" }],
      })
    ).toBe(true);
  });
});