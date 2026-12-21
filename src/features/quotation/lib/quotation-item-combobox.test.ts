import { describe, expect, it } from "vitest";

import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import type { Item } from "@/features/item/model/item.types";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import {
  catalogItemKeyFromQuotationLineItem,
  mergeQuotationLineItemsIntoComboboxGroups,
  quotationAccessorySelectGroups,
  quotationAccessorySelectOptions,
  quotationItemComboboxGroups,
  resolveQuotationCatalogItemLabel,
  resolveQuotationCatalogMaintainStock,
} from "@/features/quotation/lib/quotation-item-combobox";
import type { QuotationItemModel } from "@/features/quotation/model/quotation.types";

const mockId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

const stockMock: TempItem = {
  id: mockId,
  companyId: "c",
  skuCode: null,
  skuName: "COB WarWhite",
  description: null,
  imageUrl: null,
  category: null,
  brand: null,
  uom: "PCS",
  hsn: null,
  gstRate: null,
  itemType: "product",
  dlp: null,
  status: "active",
  gstApplicability: null,
  taxabilityType: null,
  typeOfSupply: "goods",
  isStockItem: true,
  createdAt: "",
  updatedAt: "",
};

const serviceMock: TempItem = {
  ...stockMock,
  id: "bbbbbbbb-cccc-dddd-eeee-ffffffffffff",
  skuName: "Install pack",
  typeOfSupply: "services",
  isStockItem: false,
};

const productItemId = "dddddddd-eeee-ffff-1111-222222222222";
const accessoryItemId = "eeeeeeee-ffff-1111-2222-333333333333";

const productItem = {
  id: productItemId,
  skuName: "Panel Light",
  status: "active",
  itemType: "product",
  isStockItem: true,
} as Item;

const accessoryItem = {
  id: accessoryItemId,
  skuName: "Screws",
  status: "active",
  itemType: "accessory",
  isStockItem: true,
} as Item;

describe("quotationItemComboboxGroups", () => {
  it("excludes accessory SKUs from the primary line item picker", () => {
    const groups = quotationItemComboboxGroups(
      [productItem, accessoryItem],
      []
    );
    const items = groups.find((group) => group.label === "Items")?.items ?? [];
    expect(items.some((row) => row.id === toCatalogItemKey("item", productItemId))).toBe(
      true
    );
    expect(
      items.some((row) => row.id === toCatalogItemKey("item", accessoryItemId))
    ).toBe(false);
  });

  it("maps mock maintain stock from API like the edit form", () => {
    const groups = quotationItemComboboxGroups([], [stockMock, serviceMock]);
    const mocks = groups.find((group) => group.label === "Mocks")?.items ?? [];
    const stockKey = toCatalogItemKey("temp", stockMock.id);
    const serviceKey = toCatalogItemKey("temp", serviceMock.id);
    expect(mocks.find((row) => row.id === stockKey)?.maintainStock).toBe(true);
    expect(mocks.find((row) => row.id === serviceKey)?.maintainStock).toBe(
      false
    );
  });
});

describe("quotationAccessorySelectOptions", () => {
  it("lists only accessory goods for service-line tagging", () => {
    const options = quotationAccessorySelectOptions([productItem, accessoryItem]);
    expect(options).toHaveLength(1);
    expect(options[0]?.value).toBe(toCatalogItemKey("item", accessoryItemId));
  });

  it("includes accessory mocks created from tag flow", () => {
    const accessoryMock: TempItem = {
      ...stockMock,
      id: "ffffffff-1111-2222-3333-444444444444",
      skuName: "Bracket mock",
      itemType: "accessory",
    };
    const options = quotationAccessorySelectOptions(
      [productItem],
      [accessoryMock, serviceMock]
    );
    expect(options).toHaveLength(1);
    expect(options[0]?.value).toBe(toCatalogItemKey("temp", accessoryMock.id));
    expect(options[0]?.label).toBe("Bracket mock");
  });
});

describe("quotationAccessorySelectGroups", () => {
  it("separates item masters and mocks", () => {
    const accessoryMock: TempItem = {
      ...stockMock,
      id: "ffffffff-1111-2222-3333-444444444444",
      skuName: "Bracket mock",
      itemType: "accessory",
    };
    const groups = quotationAccessorySelectGroups(
      [productItem, accessoryItem],
      [accessoryMock]
    );
    expect(groups.map((group) => group.label)).toEqual(["Items", "Mocks"]);
    expect(groups[0]?.items[0]?.itemName).toBe("Screws");
    expect(groups[1]?.items[0]?.itemName).toBe("Bracket mock");
  });
});

describe("resolveQuotationCatalogMaintainStock", () => {
  it("is false only for service catalog rows", () => {
    const groups = quotationItemComboboxGroups([], [stockMock, serviceMock]);
    expect(
      resolveQuotationCatalogMaintainStock(
        toCatalogItemKey("temp", stockMock.id),
        groups
      )
    ).toBe(true);
    expect(
      resolveQuotationCatalogMaintainStock(
        toCatalogItemKey("temp", serviceMock.id),
        groups
      )
    ).toBe(false);
  });

  it("follows isStockItem on regular items", () => {
    const itemId = "cccccccc-dddd-eeee-ffff-111111111111";
    const serviceItem = {
      id: itemId,
      skuName: "Labour",
      status: "active",
      isStockItem: false,
    } as Item;
    const groups = quotationItemComboboxGroups([serviceItem], []);
    expect(
      resolveQuotationCatalogMaintainStock(toCatalogItemKey("item", itemId), groups)
    ).toBe(false);
  });
});

describe("resolveQuotationCatalogItemLabel", () => {
  it("matches catalog keys case-insensitively", () => {
    const groups = quotationItemComboboxGroups([productItem], []);
    const mixedCaseKey = `item:${productItemId.toUpperCase()}`;
    expect(resolveQuotationCatalogItemLabel(mixedCaseKey, groups)).toBe(
      "Panel Light"
    );
  });
});

describe("mergeQuotationLineItemsIntoComboboxGroups", () => {
  it("adds quotation lines that are excluded from the primary picker", () => {
    const base = quotationItemComboboxGroups([productItem, accessoryItem], []);
    const lineItem = {
      id: "line-1",
      lineNumber: 1,
      itemId: accessoryItemId,
      tempItemId: null,
      skuCode: "SCR-1",
      itemName: "Screws",
      brand: null,
      uom: "PCS",
      itemType: "accessory",
      typeOfSupply: "goods",
      qty: "66",
      unitPrice: null,
      lineTotal: null,
      convertedQty: null,
      remarks: null,
      noOfSubItems: 0,
      stock: [],
    } satisfies QuotationItemModel;

    const merged = mergeQuotationLineItemsIntoComboboxGroups(base, [lineItem]);
    expect(
      resolveQuotationCatalogItemLabel(
        toCatalogItemKey("item", accessoryItemId),
        merged
      )
    ).toBe("Screws");
  });

  it("resolves catalog key from sku when item id is missing", () => {
    const groups = quotationItemComboboxGroups([productItem], []);
    const key = catalogItemKeyFromQuotationLineItem(
      {
        itemId: null,
        tempItemId: null,
        skuCode: null,
        itemName: null,
      },
      groups
    );
    expect(key).toBe("");

    const fromSku = catalogItemKeyFromQuotationLineItem(
      {
        itemId: null,
        tempItemId: null,
        skuCode: "PANEL",
        itemName: "Ignored",
      },
      quotationItemComboboxGroups(
        [{ ...productItem, skuCode: "PANEL" } as Item],
        []
      )
    );
    expect(fromSku).toBe(toCatalogItemKey("item", productItemId));
  });
});