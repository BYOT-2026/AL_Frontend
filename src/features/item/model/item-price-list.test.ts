import { describe, expect, it } from "vitest";

import { itemToPriceListRow } from "@/features/item/model/item-price-list";
import type { Item } from "@/features/item/model/item.types";

const baseItem: Item = {
  id: "id-1",
  companyId: "c-1",
  tempItemId: null,
  skuCode: "LP-18",
  skuName: "LED Panel 18W",
  description: null,
  imageUrl: null,
  category: null,
  brand: null,
  uom: "Nos",
  hsn: null,
  gstRate: null,
  itemType: null,
  dlp: "510.00",
  status: "active",
  gstApplicability: null,
  taxabilityType: null,
  typeOfSupply: null,
  isStockItem: true,
  createdAt: "",
  updatedAt: "",
};

describe("itemToPriceListRow", () => {
  it("maps catalog fields for the price list drawer", () => {
    expect(itemToPriceListRow(baseItem)).toEqual({
      id: "id-1",
      itemName: "LED Panel 18W",
      partNumber: "LP-18",
      brand: null,
      uom: "Nos",
      dlpLabel: "510.00",
    });
  });

  it("includes brand on the details line", () => {
    expect(
      itemToPriceListRow({ ...baseItem, brand: "phillips" }).brand
    ).toBe("phillips");
  });
});