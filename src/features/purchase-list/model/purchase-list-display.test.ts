import { describe, expect, it } from "vitest";

import {
  formatPurchaseListIdForDisplay,
  formatPurchaseListSubmittedAtForDisplay,
  formatPurchaseListSourceType,
  purchaseListCustomerName,
  purchaseListItemDetailsFromRow,
  purchaseListSalesExecutiveName,
} from "@/features/purchase-list/model/purchase-list-display";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

const base: PurchaseListItem = {
  id: "row-1",
  itemId: "item-1",
  itemCode: "ARK-1",
  itemName: "Panel",
  uom: "Nos",
  sourceType: "sales_order",
  state: "Draft",
  requiredQty: "4",
  requestedQty: "4",
  plant: "INH6",
  outstandingSoQty: null,
  availableStock: null,
  pendingQty: null,
  allocatedQty: null,
  reservedQty: null,
  cancelledQty: null,
  reconciledQty: null,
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

describe("purchase list display", () => {
  it("formats submitted list IDs in uppercase", () => {
    expect(formatPurchaseListIdForDisplay("plb-26-27-001")).toBe(
      "PLB-26-27-001"
    );
    expect(formatPurchaseListIdForDisplay(null)).toBe("—");
  });

  it("formats submitted-at timestamps", () => {
    expect(formatPurchaseListSubmittedAtForDisplay(null)).toBe("—");
    expect(
      formatPurchaseListSubmittedAtForDisplay("2026-12-21T07:35:00.000Z")
    ).toMatch(/21 Dec 2026/i);
  });

  it("formats source type labels", () => {
    expect(formatPurchaseListSourceType("sales_order")).toBe("Sales Order");
    expect(formatPurchaseListSourceType("manual")).toBe("Manual");
  });

  it("stacks item name and code for item details cells", () => {
    expect(purchaseListItemDetailsFromRow(base)).toEqual({
      title: "Panel",
      meta: "ARK-1",
    });
  });

  it("shows customer and sales executive when the list API sends them", () => {
    const row: PurchaseListItem = {
      ...base,
      customerName: "Acme Corp",
      salesExecutiveName: "Alex Rep",
    };
    expect(purchaseListCustomerName(row)).toBe("Acme Corp");
    expect(purchaseListSalesExecutiveName(row)).toBe("Alex Rep");
  });
});