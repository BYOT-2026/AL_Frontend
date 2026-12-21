import { describe, expect, it } from "vitest";

import {
  enquiryItemComboboxGroups,
  resolveEnquiryCatalogItemLabel,
} from "@/features/enquiry/lib/enquiry-item-combobox";
import { toCatalogItemKey } from "@/features/enquiry/model/enquiry-form.schema";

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