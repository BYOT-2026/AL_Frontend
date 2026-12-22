import { describe, expect, it } from "vitest";

import { enrichPurchaseListItemFromCatalog } from "@/features/purchase-list/model/purchase-list-item-catalog-enrich";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

const baseRow: PurchaseListItem = {
  id: "row-1",
  itemId: "catalog-item-1",
  itemCode: null,
  itemName: null,
  uom: "",
  sourceType: "Sales Order",
  state: "Draft",
  requiredQty: "1",
  requestedQty: "1",
  plant: "",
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

describe("enrichPurchaseListItemFromCatalog", () => {
  const catalog = new Map([
    [
      "catalog-item-1",
      { skuName: "COB WarWhite", skuCode: "124125", uom: "PCS" },
    ],
  ]);

  it("fills missing item name, code, and uom from the catalog", () => {
    const enriched = enrichPurchaseListItemFromCatalog(baseRow, catalog);
    expect(enriched.itemName).toBe("COB WarWhite");
    expect(enriched.itemCode).toBe("124125");
    expect(enriched.uom).toBe("PCS");
  });

  it("keeps API-provided labels when present", () => {
    const enriched = enrichPurchaseListItemFromCatalog(
      { ...baseRow, itemName: "From API", itemCode: "API-1", uom: "Nos" },
      catalog
    );
    expect(enriched.itemName).toBe("From API");
    expect(enriched.itemCode).toBe("API-1");
    expect(enriched.uom).toBe("Nos");
  });
});