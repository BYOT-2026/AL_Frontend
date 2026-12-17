import { describe, expect, it } from "vitest";

import {
  quotationFormToCreateRequest,
  quotationFormToPatchRequest,
} from "@/features/quotation/model/quotation-form-mappers";
import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";

const itemId = "550e8400-e29b-41d4-a716-446655440000";
const accessoryId = "660e8400-e29b-41d4-a716-446655440001";

describe("quotationFormToCreateRequest service items", () => {
  it("maps service lines with tagged accessories", () => {
    const body = quotationFormToCreateRequest({
      enableSplit: false,
      termsAndConditions: "",
      reason: "",
      lines: [
        {
          ...createEmptyQuotationLine(),
          catalogItemKey: `item:${itemId}`,
          maintainStock: false,
          qty: "1",
          unitPrice: "500",
          serviceItems: [
            {
              clientKey: "a",
              catalogItemKey: `item:${accessoryId}`,
              qty: "1",
            },
          ],
        },
      ],
    });

    expect(body.items).toHaveLength(1);
    expect(body.items?.[0]?.service_items).toEqual([
      { item_id: accessoryId, temp_item_id: null, qty: "1" },
    ]);
  });
});

describe("quotationFormToPatchRequest service items", () => {
  it("includes service_items on edit wire", () => {
    const body = quotationFormToPatchRequest({
      enableSplit: false,
      termsAndConditions: "",
      reason: "",
      lines: [
        {
          ...createEmptyQuotationLine(),
          serverLineId: "line-1",
          catalogItemKey: `item:${itemId}`,
          maintainStock: false,
          serviceItems: [
            {
              clientKey: "a",
              serverServiceItemId: "svc-1",
              catalogItemKey: `item:${accessoryId}`,
              qty: "2",
            },
          ],
        },
      ],
    });

    expect(body.items?.[0]?.service_items).toEqual([
      {
        id: "svc-1",
        item_id: accessoryId,
        temp_item_id: null,
        qty: "2",
      },
    ]);
  });

  it("sends empty splits when split is disabled to clear server splits", () => {
    const body = quotationFormToPatchRequest({
      enableSplit: false,
      termsAndConditions: "",
      reason: "",
      lines: [
        {
          ...createEmptyQuotationLine(),
          serverLineId: "line-1",
          catalogItemKey: `item:${itemId}`,
          qty: "3",
          unitPrice: "10",
          splits: [
            {
              clientKey: "s1",
              serverSplitId: "split-1",
              splitKey: "Area",
              splitQty: "3",
            },
          ],
        },
      ],
    });

    expect(body.items?.[0]?.splits).toEqual([]);
  });

  it("does not send reference on patch (OpenAPI QuotationPatchRequest)", () => {
    const body = quotationFormToPatchRequest({
      enableSplit: false,
      termsAndConditions: "Terms",
      reason: "",
      lines: [],
    });

    expect(body).toEqual({
      terms_and_conditions: "Terms",
      reason: null,
      items: [],
    });
    expect("reference" in body).toBe(false);
  });
});