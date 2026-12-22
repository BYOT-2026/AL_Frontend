import { describe, expect, it } from "vitest";

import type { Item } from "@/features/item/model/item.types";
import { salesOrderItemComboboxGroups } from "@/features/sales-order/model/sales-order-item-combobox";

const productItem = {
  id: "product-1",
  skuName: "Panel Light",
  status: "active",
  itemType: "product",
  isStockItem: true,
} as Item;

const accessoryItem = {
  id: "accessory-1",
  skuName: "Screws",
  status: "active",
  itemType: "accessory",
  isStockItem: true,
} as Item;

const disabledAccessory = {
  ...accessoryItem,
  id: "accessory-disabled",
  skuName: "Old screws",
  status: "disabled",
} as Item;

describe("salesOrderItemComboboxGroups", () => {
  it("includes accessory SKUs as sellable line items", () => {
    const groups = salesOrderItemComboboxGroups([
      productItem,
      accessoryItem,
      disabledAccessory,
    ]);
    const items = groups.find((group) => group.label === "Items")?.items ?? [];
    expect(items.map((row) => row.id)).toEqual(["product-1", "accessory-1"]);
  });
});
