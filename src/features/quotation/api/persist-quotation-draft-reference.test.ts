import { beforeEach, describe, expect, it, vi } from "vitest";

import { persistQuotationDraftReference } from "@/features/quotation/api/persist-quotation-draft-reference";
import { ApiError } from "@/lib/api/errors";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

const getEnquiryByReferenceId = vi.fn();
const updateEnquiryById = vi.fn();
const getQuotationById = vi.fn();

vi.mock("@/features/enquiry/api/get-enquiry-by-reference", () => ({
  getEnquiryByReferenceId: (...args: unknown[]) =>
    getEnquiryByReferenceId(...args),
}));

vi.mock("@/features/enquiry/api/update-enquiry", () => ({
  updateEnquiryById: (...args: unknown[]) => updateEnquiryById(...args),
}));

vi.mock("@/features/quotation/api/get-quotation", () => ({
  getQuotationById: (...args: unknown[]) => getQuotationById(...args),
}));

const quotationId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const enquiryId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
function savedDetail(
  overrides: Partial<QuotationDetailModel> = {}
): QuotationDetailModel {
  return {
    id: quotationId,
    quotationNumber: "QTN-1",
    status: "draft",
    referenceId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    enquiryId,
    refName: "REF",
    salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
    backupExecutiveIds: [],
    leadId: null,
    customerId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    leadName: null,
    customerName: "Old customer",
    mobileNumber: "9848625353",
    referredBy: "Walk-in",
    isCredited: null,
    isPosSale: null,
    termsAndConditions: "Net 30",
    reason: "Keep me",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    items: [],
    salesOrderId: null,
    ...overrides,
  };
}

describe("persistQuotationDraftReference", () => {
  beforeEach(() => {
    getEnquiryByReferenceId.mockReset();
    updateEnquiryById.mockReset();
    getQuotationById.mockReset();
  });

  it("reopens with the new customer phone after saving a party change", async () => {
    updateEnquiryById.mockResolvedValue({});
    getQuotationById.mockResolvedValue(
      savedDetail({
        mobileNumber: "9000000001",
      })
    );

    const reopened = await persistQuotationDraftReference({
      savedDetail: savedDetail(),
      header: {
        ...QUOTATION_HEADER_DEFAULTS,
        partyValue: "customer:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        mobile: "9000000001",
        referredBy: "Walk-in",
        salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
      },
    });

    expect(updateEnquiryById).toHaveBeenCalledWith(enquiryId, {
      mobile_number: "9000000001",
    });
    expect(getQuotationById).toHaveBeenCalledWith(quotationId);
    expect(reopened.mobileNumber).toBe("9000000001");
    expect(reopened.referredBy).toBe("Walk-in");
    expect(reopened.termsAndConditions).toBe("Net 30");
  });

  it("looks up the enquiry by reference when the quotation has no enquiry id", async () => {
    getEnquiryByReferenceId.mockResolvedValue({
      id: enquiryId,
      enquiryNumber: "ENQ-1",
      quotationId,
      quotationNumber: "QTN-1",
    });
    updateEnquiryById.mockResolvedValue({});
    getQuotationById.mockResolvedValue(
      savedDetail({ enquiryId: null, mobileNumber: "9000000001" })
    );

    await persistQuotationDraftReference({
      savedDetail: savedDetail({ enquiryId: null }),
      header: {
        ...QUOTATION_HEADER_DEFAULTS,
        mobile: "9000000001",
        referredBy: "Walk-in",
        salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
      },
    });

    expect(getEnquiryByReferenceId).toHaveBeenCalledWith(
      "dddddddd-dddd-4ddd-8ddd-dddddddddddd"
    );
    expect(updateEnquiryById).toHaveBeenCalledWith(enquiryId, {
      mobile_number: "9000000001",
    });
  });

  it("does not report success when no enquiry can store the phone or referral", async () => {
    getEnquiryByReferenceId.mockRejectedValue(
      new ApiError({
        category: "not_found",
        message: "Not found",
        status: 404,
        retryable: false,
      })
    );

    await expect(
      persistQuotationDraftReference({
        savedDetail: savedDetail({ enquiryId: null }),
        header: {
          ...QUOTATION_HEADER_DEFAULTS,
          mobile: "9000000001",
          referredBy: "Walk-in",
          salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
        },
      })
    ).rejects.toMatchObject({
      message: "Could not save mobile number or referred by on this quotation.",
    });
    expect(updateEnquiryById).not.toHaveBeenCalled();
  });

  it("reopens with a referral-only edit and leaves unrelated fields unchanged", async () => {
    updateEnquiryById.mockResolvedValue({});
    getQuotationById.mockResolvedValue(
      savedDetail({
        referredBy: "Architect",
      })
    );

    const reopened = await persistQuotationDraftReference({
      savedDetail: savedDetail(),
      header: {
        ...QUOTATION_HEADER_DEFAULTS,
        mobile: "9848625353",
        referredBy: "Architect",
        salesExecutiveId: "660e8400-e29b-41d4-a716-446655440001",
      },
    });

    expect(updateEnquiryById).toHaveBeenCalledWith(enquiryId, {
      referred_by: "Architect",
    });
    expect(reopened.referredBy).toBe("Architect");
    expect(reopened.mobileNumber).toBe("9848625353");
    expect(reopened.customerName).toBe("Old customer");
    expect(reopened.termsAndConditions).toBe("Net 30");
    expect(reopened.reason).toBe("Keep me");
  });
});
