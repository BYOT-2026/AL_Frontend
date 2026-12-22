import { describe, expect, it } from "vitest";

import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import {
  mergeInventoryWithStockCatalog,
  mergedInventoryListTotal,
} from "@/lib/inventory/merge-inventory-catalog";

const CATALOG_ITEM = {
  id: "11111111-1111-4111-8111-111111111111",
  skuCode: "SKU-1",
  skuName: "Bulb",
  brand: "Brand",
  uom: "PCS",
  status: "active",
  isStockItem: true,
} as const;

describe("mergeInventoryWithStockCatalog", () => {
  it("adds catalog stock items missing from inventory API rows", () => {
    const merged = mergeInventoryWithStockCatalog([], [CATALOG_ITEM]);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.itemId).toBe(CATALOG_ITEM.id);
    expect(merged[0]?.total).toBe("0");
    expect(merged[0]?.itemName).toBe("Bulb");
  });

  it("keeps inventory quantities when the catalog row exists", () => {
    const inventoryRow: InventoryItem = {
      itemId: CATALOG_ITEM.id,
      skuCode: "SKU-1",
      itemName: "Bulb",
      brand: "Brand",
      uom: "PCS",
      status: "active",
      category: null,
      facilities: [],
      total: "4.000",
    };
    const merged = mergeInventoryWithStockCatalog([inventoryRow], [CATALOG_ITEM]);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.total).toBe("4.000");
  });

  it("uses catalog status when item master is disabled", () => {
    const inventoryRow: InventoryItem = {
      itemId: CATALOG_ITEM.id,
      skuCode: "SKU-1",
      itemName: "Bulb",
      brand: "Brand",
      uom: "PCS",
      status: null,
      category: null,
      facilities: [],
      total: "4",
    };
    const merged = mergeInventoryWithStockCatalog(
      [inventoryRow],
      [{ ...CATALOG_ITEM, status: "disabled" }]
    );
    expect(merged[0]?.status).toBe("disabled");
  });

  it("fills status from catalog when inventory API omits it", () => {
    const inventoryRow: InventoryItem = {
      itemId: CATALOG_ITEM.id,
      skuCode: "SKU-1",
      itemName: "Bulb",
      brand: "Brand",
      uom: "PCS",
      status: null,
      category: null,
      facilities: [{ facilityId: "f1", facilityName: "Store", facilityKind: "store", onHand: "5" }],
      total: "5",
    };
    const merged = mergeInventoryWithStockCatalog([inventoryRow], [CATALOG_ITEM]);
    expect(merged[0]?.status).toBe("active");
  });

  it("skips non-stock catalog rows", () => {
    const merged = mergeInventoryWithStockCatalog(
      [],
      [{ ...CATALOG_ITEM, isStockItem: false }]
    );
    expect(merged).toHaveLength(0);
  });
});

describe("mergedInventoryListTotal", () => {
  it("uses catalog total when inventory is empty", () => {
    expect(mergedInventoryListTotal(0, 3, 1)).toBe(3);
  });
});