import { describe, expect, it } from "vitest";

import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { buildQuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import {
  quotationCatalogKeyHasGstRate,
  quotationFormLineIndexesMissingGstRate,
  quotationUiRowIdsMissingGstRate,
} from "@/features/quotation/model/quotation-gst-breakdown-display";
import { createEmptyQuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";

const itemId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
const tempId = "bbbbbbbb-cccc-dddd-eeee-ffffffffffff";

describe("quotationCatalogKeyHasGstRate", () => {
  const hints = buildQuotationCatalogHints(
    [
      {
        id: itemId,
        skuName: "Lamp",
        gstRate: "18",
      } as Parameters<typeof buildQuotationCatalogHints>[0][number],
    ],
    []
  );

  it("is false when a stock item has no GST rate", () => {
    const noGstHints = buildQuotationCatalogHints(
      [
        {
          id: itemId,
          skuName: "Lamp",
          gstRate: null,
        } as Parameters<typeof buildQuotationCatalogHints>[0][number],
      ],
      []
    );
    expect(
      quotationCatalogKeyHasGstRate(toCatalogItemKey("item", itemId), noGstHints)
    ).toBe(false);
  });

  it("reads GST from mocks when temp items are provided", () => {
    expect(
      quotationCatalogKeyHasGstRate(toCatalogItemKey("temp", tempId), hints, [
        {
          id: tempId,
          skuName: "Mock",
          gstRate: "5",
        } as NonNullable<Parameters<typeof quotationCatalogKeyHasGstRate>[2]>[number],
      ])
    ).toBe(true);
  });

  it("is true for a catalog item with GST", () => {
    expect(
      quotationCatalogKeyHasGstRate(toCatalogItemKey("item", itemId), hints)
    ).toBe(true);
  });
});

describe("quotationFormLineIndexesMissingGstRate", () => {
  const hints = buildQuotationCatalogHints(
    [
      {
        id: itemId,
        skuName: "Lamp",
        gstRate: null,
      } as Parameters<typeof buildQuotationCatalogHints>[0][number],
    ],
    []
  );

  it("flags lines with items that lack a GST rate", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", itemId);
    expect(quotationFormLineIndexesMissingGstRate([line], hints)).toEqual([0]);
  });
});

describe("quotationUiRowIdsMissingGstRate", () => {
  const hints = buildQuotationCatalogHints([], []);

  it("skips empty and split child rows", () => {
    const rows = [
      createEmptyQuotationUiRow(),
      {
        ...createEmptyQuotationUiRow(),
        catalogItemKey: toCatalogItemKey("item", itemId),
      },
      {
        ...createEmptyQuotationUiRow(),
        isSplitChild: true,
        catalogItemKey: toCatalogItemKey("item", itemId),
      },
    ];
    expect(quotationUiRowIdsMissingGstRate(rows, hints)).toEqual([rows[1]!.id]);
  });
});