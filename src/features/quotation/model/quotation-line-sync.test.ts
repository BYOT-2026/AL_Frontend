import { describe, expect, it } from "vitest";

import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import { quotationRemovedServerLineIds } from "@/features/quotation/model/quotation-line-sync";
import type { QuotationItemModel } from "@/features/quotation/model/quotation.types";

function item(id: string): QuotationItemModel {
  return {
    id,
    lineNumber: 1,
    itemId: "550e8400-e29b-41d4-a716-446655440000",
    tempItemId: null,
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
    remarks: null,
    noOfSubItems: 0,
    stock: [],
  };
}

describe("quotationRemovedServerLineIds", () => {
  it("returns ids removed in the UI but still on the server", () => {
    const kept = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const removed = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
    const formLines = [
      {
        ...createEmptyQuotationLine(),
        serverLineId: kept,
      },
    ];

    expect(
      quotationRemovedServerLineIds([item(kept), item(removed)], formLines)
    ).toEqual([removed]);
  });
});
