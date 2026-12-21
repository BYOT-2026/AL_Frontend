import { describe, expect, it } from "vitest";

import type { Item } from "@/features/item/model/item.types";
import { stockAdjustmentItemComboboxGroups } from "@/features/stock-adjustment/lib/stock-adjustment-item-combobox";

const baseItem: Item = {
  id: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  tempItemId: null,
  skuCode: "123124512421",
  skuName: "COB Warm White 12W",
  description: null,
  imageUrl: null,
  category: "Product",
  brand: "Philips",
  uom: "PCS",
  hsn: null,
  gstRate: null,
  itemType: null,
  dlp: null,
  status: "active",
  gstApplicability: null,
  taxabilityType: null,
  typeOfSupply: null,
  isStockItem: true,
  createdAt: "",
  updatedAt: "",
};

describe("stockAdjustmentItemComboboxGroups", () => {
  it("groups stock items under Items with multi-line metadata", () => {
    const groups = stockAdjustmentItemComboboxGroups([baseItem]);
    expect(groups).toEqual([
      {
        label: "Items",
        items: [
          {
            id: baseItem.id,
            itemName: "COB Warm White 12W",
            itemCode: "123124512421",
            brand: "Philips",
            itemGroup: "Product",
            uom: "PCS",
            maintainStock: true,
          },
        ],
      },
    ]);
  });

  it("lists disabled stock items in the same group as active items", () => {
    const disabled: Item = {
      ...baseItem,
      id: "33333333-3333-4333-8333-333333333333",
      skuName: "Retired SKU",
      status: "disabled",
    };
    const groups = stockAdjustmentItemComboboxGroups([baseItem, disabled]);
    expect(groups.map((group) => group.label)).toEqual(["Items"]);
    expect(groups[0]?.items.map((item) => item.itemName)).toEqual([
      "COB Warm White 12W",
      "Retired SKU",
    ]);
  });
});