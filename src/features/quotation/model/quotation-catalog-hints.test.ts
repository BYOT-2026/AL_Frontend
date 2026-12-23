import { describe, expect, it } from "vitest";

import {
  buildQuotationCatalogHints,
  quotationLineAmountForDisplay,
  quotationStockBreakdownForCatalogKey,
} from "@/features/quotation/model/quotation-catalog-hints";

describe("quotationLineAmountForDisplay", () => {
  it("multiplies qty and unit price for draft lines", () => {
    expect(quotationLineAmountForDisplay("2", "1250")).toBe("2500");
  });

  it("prefers server line total when present", () => {
    expect(quotationLineAmountForDisplay("2", "100", "199.50")).toBe("199.5");
  });

  it("uses the unit price as the amount for a service line with no quantity", () => {
    expect(quotationLineAmountForDisplay("", "1000", undefined, true)).toBe(
      "1000"
    );
  });
});

describe("buildQuotationCatalogHints", () => {
  const itemId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

  it("maps inventory facilities from the API into stockByItemId", () => {
    const hints = buildQuotationCatalogHints(
      [],
      [
        {
          itemId,
          skuCode: null,
          itemName: "Lamp",
          brand: null,
          uom: "PCS",
          status: "active",
          category: null,
          total: "10.000",
          facilities: [
            {
              facilityId: "11111111-1111-1111-1111-111111111111",
              facilityName: "Main Warehouse",
              facilityKind: "warehouse",
              onHand: "6.000",
            },
            {
              facilityId: "22222222-2222-2222-2222-222222222222",
              facilityName: "Store",
              facilityKind: "store",
              onHand: "4.000",
            },
          ],
        },
      ]
    );

    const breakdown = quotationStockBreakdownForCatalogKey(
      `item:${itemId}`,
      hints
    );
    expect(breakdown?.facilities).toHaveLength(2);
    expect(breakdown?.total).toBe("10.000");
    expect(breakdown?.uom).toBe("PCS");
    expect(hints.stockTotalByItemId.get(itemId)).toBe("10");
  });
});
