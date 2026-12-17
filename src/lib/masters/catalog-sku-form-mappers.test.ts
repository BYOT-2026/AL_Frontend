import { describe, expect, it } from "vitest";

import {
  catalogSkuFormToWire,
  catalogStockFieldsToWire,
  resolveIsStockItemFromApi,
  typeOfSupplyFromIsStockItem,
} from "@/lib/masters/catalog-sku-form-mappers";
import { CATALOG_SKU_FORM_DEFAULTS } from "@/lib/masters/catalog-sku-form.schema";

describe("catalogSkuFormToWire", () => {
  it("maps description to wire", () => {
    expect(
      catalogSkuFormToWire({
        ...CATALOG_SKU_FORM_DEFAULTS,
        skuName: "Lamp",
        description: "  Indoor use  ",
      }).description
    ).toBe("Indoor use");
  });
});

describe("catalogStockFieldsToWire", () => {
  it("maps maintain stock on to goods", () => {
    expect(catalogStockFieldsToWire(true)).toEqual({
      is_stock_item: true,
      type_of_supply: "goods",
    });
    expect(typeOfSupplyFromIsStockItem(true)).toBe("goods");
  });

  it("maps maintain stock off to services", () => {
    expect(catalogStockFieldsToWire(false)).toEqual({
      is_stock_item: false,
      type_of_supply: "services",
    });
    expect(typeOfSupplyFromIsStockItem(false)).toBe("services");
  });
});

describe("resolveIsStockItemFromApi", () => {
  it("maps maintain stock from is_stock_item, else type_of_supply", () => {
    expect(
      resolveIsStockItemFromApi({
        isStockItem: true,
        typeOfSupply: null,
      })
    ).toBe(true);
    expect(
      resolveIsStockItemFromApi({
        isStockItem: false,
        typeOfSupply: null,
      })
    ).toBe(false);
    expect(
      resolveIsStockItemFromApi({
        isStockItem: null,
        typeOfSupply: "goods",
      })
    ).toBe(true);
    expect(
      resolveIsStockItemFromApi({
        isStockItem: null,
        typeOfSupply: "services",
      })
    ).toBe(false);
  });
});