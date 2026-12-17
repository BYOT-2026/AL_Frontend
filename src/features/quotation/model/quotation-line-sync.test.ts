import { describe, expect, it } from "vitest";

import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import {
  quotationPersistedLineHasTempItem,
  quotationRemovedServerLineIds,
} from "@/features/quotation/model/quotation-line-sync";
import type { QuotationItemModel } from "@/features/quotation/model/quotation.types";

const catalogLineId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const mockLineId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

function item(id: string, tempItemId: string | null = null): QuotationItemModel {
  return {
    id,
    lineNumber: 1,
    itemId: tempItemId ? null : "550e8400-e29b-41d4-a716-446655440000",
    tempItemId,
    skuCode: null,
    itemName: "Line",
    brand: null,
    uom: null,
    itemType: null,
    typeOfSupply: null,
    qty: "1",
    unitPrice: "10",
    lineTotal: "10",
    convertedQty: null,
    noOfSubItems: 0,
    stock: [],
  };
}

describe("quotationRemovedServerLineIds", () => {
  it("returns ids removed from the form but still on the server", () => {
    const previous = [item(catalogLineId), item(mockLineId, "temp-1")];
    const formLines = [
      {
        ...createEmptyQuotationLine(),
        serverLineId: catalogLineId,
      },
    ];

    expect(quotationRemovedServerLineIds(previous, formLines)).toEqual([
      mockLineId,
    ]);
  });
});

describe("quotationPersistedLineHasTempItem", () => {
  it("detects persisted mock lines", () => {
    expect(quotationPersistedLineHasTempItem([item(catalogLineId)])).toBe(
      false
    );
    expect(
      quotationPersistedLineHasTempItem([
        item(catalogLineId),
        item(mockLineId, "temp-1"),
      ])
    ).toBe(true);
  });
});