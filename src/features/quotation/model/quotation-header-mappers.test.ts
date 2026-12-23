import { describe, expect, it } from "vitest";

import {
  quotationHeaderAfterDraftPatchSave,
  quotationHeaderToReferenceWire,
} from "@/features/quotation/model/quotation-header-mappers";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";

describe("quotationHeaderToReferenceWire", () => {
  it("maps referred_by on ReferenceInput", () => {
    const wire = quotationHeaderToReferenceWire({
      ...QUOTATION_HEADER_DEFAULTS,
      partyValue: "lead:550e8400-e29b-41d4-a716-446655440000",
      mobile: "9876543210",
      partyTypeLabel: "Lead",
      salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
      referredBy: "Trade fair",
    });

    expect(wire).toEqual({
      sales_executive: "660e8400-e29b-41d4-a716-446655440001",
      backup_executive: null,
      lead_id: "550e8400-e29b-41d4-a716-446655440000",
      customer_id: null,
      mobile_number: "9876543210",
      referred_by: "Trade fair",
      is_pos_sale: false,
    });
  });

  it("sends null referred_by when empty", () => {
    const wire = quotationHeaderToReferenceWire({
      ...QUOTATION_HEADER_DEFAULTS,
      partyValue: "lead:550e8400-e29b-41d4-a716-446655440000",
      mobile: "9876543210",
      partyTypeLabel: "Lead",
      salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
      referredBy: "  ",
    });

    expect(wire.referred_by).toBeNull();
  });
});

describe("quotationHeaderAfterDraftPatchSave", () => {
  it("merges party from patch response and keeps other header fields the user saved", () => {
    const customerId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const headerSaved = {
      ...QUOTATION_HEADER_DEFAULTS,
      partyValue: `customer:${customerId}`,
      mobile: "9000000001",
      partyTypeLabel: "Customer",
      salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
    };

    const result = quotationHeaderAfterDraftPatchSave({
      savedDetail: {
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        quotationNumber: "QTN-1",
        status: "draft",
        referenceId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        enquiryId: null,
        refName: "REF",
        salesExecutiveId: headerSaved.salesExecutiveId,
        backupExecutiveIds: [],
        leadId: null,
        customerId,
        leadName: null,
        customerName: "Acme",
        mobileNumber: "9848625353",
        referredBy: null,
        isCredited: null,
        isPosSale: null,
        termsAndConditions: null,
        reason: null,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-01-01T00:00:00Z",
        items: [],
        salesOrderId: null,
      },
      headerSaved,
      detailsEditable: true,
    });

    expect(result.partyValue).toBe(`customer:${customerId}`);
    expect(result.partyTypeLabel).toBe("Customer");
    expect(result.mobile).toBe("9848625353");
    expect(result.referredBy).toBe("");
    expect(result.salesExecutiveId).toBe(headerSaved.salesExecutiveId);
  });
});
