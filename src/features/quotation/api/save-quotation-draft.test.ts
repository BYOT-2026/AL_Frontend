import { beforeEach, describe, expect, it, vi } from "vitest";

import { saveQuotationDraftById } from "@/features/quotation/api/save-quotation-draft";
import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

const deleteQuotationItemById = vi.fn();
const updateQuotationById = vi.fn();

vi.mock("@/features/quotation/api/delete-quotation-item", () => ({
  deleteQuotationItemById: (...args: unknown[]) =>
    deleteQuotationItemById(...args),
}));

vi.mock("@/features/quotation/api/update-quotation", () => ({
  updateQuotationById: (...args: unknown[]) => updateQuotationById(...args),
}));

const catalogLineId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const mockLineId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
const quotationId = "qqqqqqqq-qqqq-qqqq-qqqq-qqqqqqqqqqqq";

describe("saveQuotationDraftById", () => {
  beforeEach(() => {
    deleteQuotationItemById.mockReset();
    updateQuotationById.mockReset();
  });

  it("deletes removed lines before PATCH so reopening shows catalog-only draft", async () => {
    const persisted: QuotationDetailModel = {
      id: quotationId,
      quotationNumber: "QTN-26-27-010",
      status: "draft",
      referenceId: "rrrrrrrr-rrrr-rrrr-rrrr-rrrrrrrrrrrr",
      enquiryId: null,
      refName: "Acme",
      salesExecutiveId: null,
      backupExecutiveIds: [],
      leadId: null,
      customerId: null,
      leadName: null,
      customerName: null,
      mobileNumber: null,
      referredBy: null,
      termsAndConditions: null,
      reason: null,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
      items: [
        {
          id: catalogLineId,
          lineNumber: 1,
          itemId: "550e8400-e29b-41d4-a716-446655440000",
          tempItemId: null,
          skuCode: "SKU",
          itemName: "Catalog",
          brand: null,
          uom: "Nos",
          itemType: null,
          typeOfSupply: null,
          qty: "1",
          unitPrice: "10",
          lineTotal: "10",
          convertedQty: null,
          noOfSubItems: 0,
          stock: [],
        },
      ],
    };

    updateQuotationById.mockResolvedValue(persisted);

    const formLine = {
      ...createEmptyQuotationLine(),
      serverLineId: catalogLineId,
      catalogItemKey: "item:550e8400-e29b-41d4-a716-446655440000",
      qty: "1",
      unitPrice: "10",
    };

    const result = await saveQuotationDraftById(quotationId, {
      previousItems: [
        persisted.items[0]!,
        {
          ...persisted.items[0]!,
          id: mockLineId,
          lineNumber: 2,
          itemId: null,
          tempItemId: "660e8400-e29b-41d4-a716-446655440001",
        },
      ],
      patch: {
        terms_and_conditions: null,
        reason: null,
        items: [
          {
            id: catalogLineId,
            item_id: "550e8400-e29b-41d4-a716-446655440000",
            temp_item_id: null,
            qty: "1",
            unit_price: "10",
            splits: [],
            service_items: null,
          },
        ],
      },
      formLines: [formLine],
    });

    expect(deleteQuotationItemById).toHaveBeenCalledWith(
      quotationId,
      mockLineId
    );
    expect(updateQuotationById).toHaveBeenCalledAfter(deleteQuotationItemById);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.tempItemId).toBeNull();
  });
});