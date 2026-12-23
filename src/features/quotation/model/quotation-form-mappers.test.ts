import { describe, expect, it } from "vitest";

import {
  quotationFormToCreateRequest,
  quotationFormToPatchRequest,
} from "@/features/quotation/model/quotation-form-mappers";
import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";
const itemId = "550e8400-e29b-41d4-a716-446655440000";

describe("quotationFormToCreateRequest service lines", () => {
  it("sends unit price and default qty when the UI does not collect quantity", () => {
    const line = {
      ...createEmptyQuotationLine(),
      catalogItemKey: `item:${itemId}`,
      maintainStock: false,
      qty: "",
      unitPrice: "500",
    };
    const values = { enableSplit: false, lines: [line] };
    expect(quotationFormToCreateRequest(values).items).toEqual([
      {
        item_id: itemId,
        temp_item_id: null,
        qty: "1",
        unit_price: "500.00",
        remarks: null,
      },
    ]);
    expect(quotationFormToPatchRequest(values).items?.[0]).toMatchObject({
      item_id: itemId,
      qty: "1",
      unit_price: "500.00",
    });
  });
});

describe("quotationFormToPatchRequest", () => {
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

  it("sends mobile and referred by on quotation patch", () => {
    const body = quotationFormToPatchRequest(
      {
        enableSplit: false,
        termsAndConditions: "",
        reason: "",
        lines: [],
      },
      {
        header: {
          ...QUOTATION_HEADER_DEFAULTS,
          partyValue: "customer:550e8400-e29b-41d4-a716-446655440000",
          mobile: "9876543210",
          referredBy: "Showroom",
          isPosSale: true,
        },
      }
    );

    expect(body.mobile_number).toBe("9876543210");
    expect(body.referred_by).toBe("Showroom");
    expect(body.is_pos_sale).toBe(true);
    expect(body.customer_id).toBe("550e8400-e29b-41d4-a716-446655440000");
  });
});
