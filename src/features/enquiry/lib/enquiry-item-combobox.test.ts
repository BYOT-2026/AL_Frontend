import { describe, expect, it } from "vitest";

import { enquiryItemComboboxGroups } from "@/features/enquiry/lib/enquiry-item-combobox";
import type { Item } from "@/features/item/model/item.types";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";

const itemId = "11111111-1111-4111-8111-111111111111";
const mockId = "22222222-2222-4222-8222-222222222222";
const convertedMockId = "33333333-3333-4333-8333-333333333333";

function baseItem(overrides: Partial<Item> = {}): Item {
  return {
    id: itemId,
    skuName: "Stock SKU",
    skuCode: "SKU-1",
    brand: null,
    itemType: "product",
    uom: "PCS",
    status: "active",
    isStockItem: true,
    ...overrides,
  } as Item;
}

function baseMock(overrides: Partial<TempItem> = {}): TempItem {
  return {
    id: mockId,
    skuName: "Active Mock",
    skuCode: "M-1",
    brand: null,
    itemType: "accessory",
    status: "active",
    ...overrides,
  } as TempItem;
}

describe("enquiryItemComboboxGroups", () => {
  it("lists only active mocks; converted mocks rely on Items group", () => {
    const groups = enquiryItemComboboxGroups(
      [baseItem()],
      [
        baseMock(),
        baseMock({
          id: convertedMockId,
          skuName: "Converted Mock",
          status: "converted",
        }),
      ]
    );

    const mockGroup = groups.find((group) => group.label === "Mocks");
    expect(mockGroup?.items).toHaveLength(1);
    expect(mockGroup?.items[0]?.id).toBe(`temp:${mockId}`);

    const itemsGroup = groups.find((group) => group.label === "Items");
    expect(itemsGroup?.items).toHaveLength(1);
  });
});