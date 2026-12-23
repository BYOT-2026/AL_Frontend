import { describe, expect, it, vi } from "vitest";

import { submitQuotationById } from "@/features/quotation/api/submit-quotation";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ createAppApiClient: () => ({ post }) }));

const quotationId = "11111111-1111-4111-8111-111111111111";

function submittedDetail(isCredited: boolean) {
  return {
    id: quotationId,
    quotation_number: "QTN-1",
    status: "converted",
    reference_id: "22222222-2222-4222-8222-222222222222",
    enquiry_id: null,
    ref_name: "Acme",
    sales_executive: null,
    backup_executive: null,
    lead_id: null,
    customer_id: "33333333-3333-4333-8333-333333333333",
    mobile_number: "9876543210",
    referred_by: null,
    is_credited: isCredited,
    is_pos_sale: false,
    terms_and_conditions: null,
    reason: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    items: [],
    sales_order_id: "44444444-4444-4444-8444-444444444444",
  };
}

describe("submitQuotationById", () => {
  it("posts is_credited true for credit", async () => {
    post.mockResolvedValue({ data: submittedDetail(true) });
    const result = await submitQuotationById(quotationId, true);
    expect(post).toHaveBeenCalledWith(
      `/api/v1/quotations/${quotationId}/submit`,
      { is_credited: true }
    );
    expect(result.isCredited).toBe(true);
  });

  it("posts is_credited false for advance", async () => {
    post.mockResolvedValue({ data: submittedDetail(false) });
    const result = await submitQuotationById(quotationId, false);
    expect(post).toHaveBeenCalledWith(
      `/api/v1/quotations/${quotationId}/submit`,
      { is_credited: false }
    );
    expect(result.isCredited).toBe(false);
  });
});
