import { describe, expect, it } from "vitest";

import type { Item } from "@/features/item/model/item.types";
import {
  grnEligibleStockItems,
  grnItemComboboxGroups,
} from "@/features/grn/lib/grn-item-combobox";

const baseItem: Item = {
  id: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  tempItemId: null,
  skuCode: "SKU-1",
  skuName: "Active lamp",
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

describe("grnItemComboboxGroups", () => {
  it("omits disabled stock items", () => {
    const disabled: Item = {
      ...baseItem,
      id: "33333333-3333-4333-8333-333333333333",
      skuCode: "SKU-OFF",
      skuName: "Retired lamp",
      status: "disabled",
    };
    const groups = grnItemComboboxGroups([baseItem, disabled]);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.items).toHaveLength(1);
    expect(groups[0]?.items[0]?.id).toBe(baseItem.id);
  });
});

describe("grnEligibleStockItems", () => {
  it("excludes non-stock and disabled rows", () => {
    const disabled: Item = { ...baseItem, status: "disabled" };
    const nonStock: Item = { ...baseItem, isStockItem: false };
    expect(grnEligibleStockItems([baseItem, disabled, nonStock])).toEqual([
      baseItem,
    ]);
  });
});