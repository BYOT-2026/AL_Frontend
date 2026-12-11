import { describe, expect, it } from "vitest";

import {
  catalogStockFieldsToWire,
  typeOfSupplyFromIsStockItem,
} from "@/lib/masters/catalog-sku-form-mappers";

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