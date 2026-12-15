import { describe, expect, it } from "vitest";

import { normalizeEnquiryGet } from "@/features/enquiry/model/enquiry.types";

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
  media_files: [
    {
      url: "https://storage.test/uuid.xlsx",
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      filename: "BOQ.xlsx",
    },
  ],
};

describe("normalizeEnquiryGet", () => {
  it("maps media_files with uploaded filename", () => {
    const detail = normalizeEnquiryGet(header);
    expect(detail.mediaFiles).toEqual([
      {
        url: "https://storage.test/uuid.xlsx",
        mediaType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        fileName: "BOQ.xlsx",
      },
    ]);
  });
});