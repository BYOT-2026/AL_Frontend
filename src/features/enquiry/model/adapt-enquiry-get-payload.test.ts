import { describe, expect, it } from "vitest";

import { adaptEnquiryGetPayloadForParse } from "@/features/enquiry/model/adapt-enquiry-get-payload";
import {
  enquiryGetResponseDtoSchema,
  normalizeEnquiryGet,
} from "@/features/enquiry/model/enquiry.types";

describe("adaptEnquiryGetPayloadForParse", () => {
  const header = {
    id: "11111111-1111-4111-8111-111111111111",
    enquiry_number: "enq-26-27-001",
    enquiry_date: "2026-12-12",
    status: "draft",
    referred_by: null,
    reason: null,
    reference_id: "22222222-2222-4222-8222-222222222222",
    ref_name: "121226ABCD001",
    sales_executive: null,
    backup_executive: null,
    lead_id: null,
    customer_id: null,
    mobile_number: null,
    created_at: "2026-12-12T00:00:00Z",
    updated_at: "2026-12-12T00:00:00Z",
    items: [],
  };

  it("converts legacy media_urls for strict parse", () => {
    const adapted = adaptEnquiryGetPayloadForParse({
      ...header,
      media_urls: ["https://storage.test/a.pdf"],
    });
    const parsed = enquiryGetResponseDtoSchema.safeParse(adapted);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const detail = normalizeEnquiryGet(parsed.data);
    expect(detail.mediaFiles[0]?.url).toBe("https://storage.test/a.pdf");
  });

  it("leaves media_files payloads unchanged", () => {
    const payload = {
      ...header,
      media_files: [
        { url: "https://x/y.xlsx", type: "application/vnd.ms-excel", filename: "BOQ.xlsx" },
      ],
    };
    expect(adaptEnquiryGetPayloadForParse(payload)).toEqual(payload);
  });
});