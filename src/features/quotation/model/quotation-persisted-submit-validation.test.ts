import { describe, expect, it } from "vitest";

import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import {
  quotationPersistedLinesMismatchMessage,
  validateQuotationPersistedForSubmit,
} from "@/features/quotation/model/quotation-persisted-submit-validation";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

const itemId = "550e8400-e29b-41d4-a716-446655440000";
const mockId = "660e8400-e29b-41d4-a716-446655440001";
const catalogLineId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const mockLineId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

function draftDetail(
  items: QuotationDetailModel["items"]
): QuotationDetailModel {
  return {
    id: "qqqqqqqq-qqqq-qqqq-qqqq-qqqqqqqqqqqq",
    quotationNumber: "QTN-26-27-001",
    status: "draft",
    referenceId: "rrrrrrrr-rrrr-rrrr-rrrr-rrrrrrrrrrrr",
    enquiryId: null,
    refName: "Acme",
    salesExecutiveId: null,
    backupExecutiveIds: [],
    leadId: null,
    customerId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    leadName: null,
    customerName: "Acme",
    mobileNumber: "9999999999",
    referredBy: null,
    termsAndConditions: null,
    reason: null,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    items,
  };
}

describe("quotationPersistedLinesMismatchMessage", () => {
  it("flags when persisted lines outnumber the form", () => {
    const message = quotationPersistedLinesMismatchMessage(1, [
      { id: catalogLineId },
      { id: mockLineId },
    ]);
    expect(message).toMatch(/not saved/i);
  });
});

describe("validateQuotationPersistedForSubmit", () => {
  it("blocks submit when a mock line is still persisted after a UI removal", () => {
    const detail = draftDetail([
      {
        id: catalogLineId,
        lineNumber: 1,
        itemId: itemId,
        tempItemId: null,
        skuCode: "SKU",
        itemName: "Catalog item",
        brand: null,
        uom: "Nos",
        itemType: null,
        typeOfSupply: null,
        qty: "1",
        unitPrice: "100",
        lineTotal: "100",
        convertedQty: null,
        noOfSubItems: 0,
        stock: [],
      },
      {
        id: mockLineId,
        lineNumber: 2,
        itemId: null,
        tempItemId: mockId,
        skuCode: null,
        itemName: "Mock line",
        brand: null,
        uom: "Nos",
        itemType: null,
        typeOfSupply: null,
        qty: "1",
        unitPrice: "50",
        lineTotal: "50",
        convertedQty: null,
        noOfSubItems: 0,
        stock: [],
      },
    ]);

    const result = validateQuotationPersistedForSubmit({
      detail,
      partyValue: `customer:cccccccc-cccc-cccc-cccc-cccccccccccc`,
      enableGstBreakdown: false,
      catalogHints: { itemById: new Map(), gstRateByItemId: new Map() },
      catalogTempItems: [],
      catalogGroups: [],
      splitsByItemId: new Map(),
      serviceItemsByItemId: new Map(),
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("mocks to items");
    }
  });

  it("allows submit when persisted lines are catalog-only", () => {
    const line = {
      ...createEmptyQuotationLine(),
      serverLineId: catalogLineId,
      catalogItemKey: toCatalogItemKey("item", itemId),
      qty: "1",
      unitPrice: "100",
    };

    const detail = draftDetail([
      {
        id: catalogLineId,
        lineNumber: 1,
        itemId: itemId,
        tempItemId: null,
        skuCode: "SKU",
        itemName: "Catalog item",
        brand: null,
        uom: "Nos",
        itemType: null,
        typeOfSupply: null,
        qty: "1",
        unitPrice: "100",
        lineTotal: "100",
        convertedQty: null,
        noOfSubItems: 0,
        stock: [],
      },
    ]);

    const result = validateQuotationPersistedForSubmit({
      detail,
      partyValue: `customer:cccccccc-cccc-cccc-cccc-cccccccccccc`,
      enableGstBreakdown: false,
      catalogHints: { itemById: new Map(), gstRateByItemId: new Map() },
      catalogTempItems: [],
      catalogGroups: [],
      splitsByItemId: new Map(),
      serviceItemsByItemId: new Map(),
    });

    expect(result.ok).toBe(true);
    expect(line.catalogItemKey).toContain(itemId);
  });
});