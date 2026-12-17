import { describe, expect, it } from "vitest";

import { buildQuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  quotationAccessoryAvailablePillDisplay,
  quotationAccessoryStockSections,
} from "@/features/quotation/model/quotation-accessory-stock-display";

const screwId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
const nutId = "bbbbbbbb-bbbb-cccc-dddd-eeeeeeeeeeee";

describe("quotationAccessoryStockSections", () => {
  const hints = buildQuotationCatalogHints([], [
    {
      itemId: screwId,
      skuCode: null,
      itemName: "Screws",
      brand: null,
      uom: "PCS",
      status: "active",
      total: "100",
      facilities: [
        {
          facilityId: "11111111-1111-1111-1111-111111111111",
          facilityName: "Warehouse",
          facilityKind: "warehouse",
          onHand: "100",
        },
      ],
    },
    {
      itemId: nutId,
      skuCode: null,
      itemName: "Nut",
      brand: null,
      uom: "PCS",
      status: "active",
      total: "25",
      facilities: [
        {
          facilityId: "22222222-2222-2222-2222-222222222222",
          facilityName: "Store",
          facilityKind: "store",
          onHand: "25",
        },
      ],
    },
  ]);

  it("builds a section per tagged accessory and sums totals for the pill", () => {
    const sections = quotationAccessoryStockSections(
      [
        {
          clientKey: "a",
          catalogItemKey: `item:${screwId}`,
          qty: "2",
        },
        {
          clientKey: "b",
          catalogItemKey: `item:${nutId}`,
          qty: "1",
        },
      ],
      hints,
      (key) => (key.includes(screwId) ? "Screws" : "Nut")
    );
    expect(sections).toHaveLength(2);
    expect(quotationAccessoryAvailablePillDisplay(sections)).toBe("125");
  });
});