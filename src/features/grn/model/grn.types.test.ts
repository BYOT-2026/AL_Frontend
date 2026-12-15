import { describe, expect, it } from "vitest";

import {
  grnListResponseDtoSchema,
  normalizeGrnDetail,
} from "@/features/grn/model/grn.types";

describe("grnListResponseDtoSchema", () => {
  it("accepts the OpenAPI GRN list shape", () => {
    const parsed = grnListResponseDtoSchema.safeParse({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          company_id: "22222222-2222-4222-8222-222222222222",
          grn_number: "GRN-0001",
          supplier_id: "33333333-3333-4333-8333-333333333333",
          invoice_number: "INV-9",
          invoice_date: "2026-03-01",
          status: "draft",
          revision_no: 0,
          submitted_at: null,
          cancelled_at: null,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          lines: [],
          revisions: [],
          supplier_name: "Wire Co",
          created_by_name: "Ada",
        },
      ],
      limit: 50,
      offset: 0,
      total: 1,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const grn = normalizeGrnDetail(parsed.data.items[0]!);
    expect(grn.grnNumber).toBe("GRN-0001");
    expect(grn.supplierName).toBe("Wire Co");
  });
});