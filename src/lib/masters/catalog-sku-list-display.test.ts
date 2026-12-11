import { describe, expect, it } from "vitest";

import {
  formatCatalogGoodsTypeForList,
  formatCatalogMaintainStockForList,
} from "@/lib/masters/catalog-sku-list-display";

describe("formatCatalogGoodsTypeForList", () => {
  it("maps API item_type values", () => {
    expect(formatCatalogGoodsTypeForList("product")).toBe("Product");
    expect(formatCatalogGoodsTypeForList("accessory")).toBe("Accessory");
    expect(formatCatalogGoodsTypeForList(null)).toBe("—");
  });
});

describe("formatCatalogMaintainStockForList", () => {
  it("maps is_stock_item and type_of_supply to Yes/No", () => {
    expect(
      formatCatalogMaintainStockForList({
        isStockItem: true,
        typeOfSupply: "goods",
      })
    ).toBe("Yes");
    expect(
      formatCatalogMaintainStockForList({
        isStockItem: null,
        typeOfSupply: "services",
      })
    ).toBe("No");
    expect(
      formatCatalogMaintainStockForList({
        isStockItem: null,
        typeOfSupply: null,
      })
    ).toBe("—");
  });
});