import { describe, expect, it } from "vitest";

import {
  enquiryItemComboboxGroups,
  resolveEnquiryCatalogItemLabel,
} from "@/features/enquiry/lib/enquiry-item-combobox";
import {
  filterDocumentLineItemGroups,
  takenDocumentLineItemIds,
} from "@/lib/document-line-uniqueness";
import type { Item } from "@/features/item/model/item.types";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { toCatalogItemKey } from "@/features/enquiry/model/enquiry-form.schema";

describe("enquiryItemComboboxGroups", () => {
  it("includes accessory SKUs as enquiry line items", () => {
    const accessory = {
      id: "accessory-1",
      skuName: "Screws",
      status: "active",
      itemType: "accessory",
      isStockItem: true,
    } as Item;
    const groups = enquiryItemComboboxGroups([accessory], []);
    expect(groups[0]?.items.map((row) => row.id)).toEqual([
      toCatalogItemKey("item", "accessory-1"),
    ]);
  });

  it("filters out already-selected mocks on other enquiry lines", () => {
    const mock1 = {
      id: "mock-1",
      skuName: "Custom Spot",
      status: "active",
      isStockItem: true,
    } as TempItem;
    const mock2 = {
      id: "mock-2",
      skuName: "Custom Track",
      status: "active",
      isStockItem: true,
    } as TempItem;
    const groups = enquiryItemComboboxGroups([], [mock1, mock2]);
    const mock1Key = toCatalogItemKey("temp", "mock-1");
    const filtered = filterDocumentLineItemGroups(
      groups,
      takenDocumentLineItemIds([], [mock1Key, ""], ""),
      ""
    );
    expect(filtered[0]?.items.map((row) => row.id)).toEqual([
      toCatalogItemKey("temp", "mock-2"),
    ]);
  });
});

describe("resolveEnquiryCatalogItemLabel", () => {
  it("finds the display name for a catalog key", () => {
    const itemId = "33333333-3333-4333-8333-333333333333";
    const groups = enquiryItemComboboxGroups(
      [
        {
          id: itemId,
          companyId: "company-1",
          tempItemId: null,
          description: null,
          imageUrl: null,
          category: null,
          hsn: null,
          gstRate: null,
          dlp: null,
          gstApplicability: null,
          taxabilityType: null,
          typeOfSupply: null,
          createdAt: "",
          updatedAt: "",
          skuName: "LED Panel 18W",
          skuCode: "LP18",
          brand: "Arkah",
          itemType: "Panel",
          uom: "Nos",
          status: "active",
          isStockItem: true,
        },
      ],
      []
    );
    const key = toCatalogItemKey("item", itemId);
    expect(resolveEnquiryCatalogItemLabel(key, groups)).toBe("LED Panel 18W");
    expect(resolveEnquiryCatalogItemLabel("", groups)).toBe("");
  });
});
