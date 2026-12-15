import { describe, expect, it } from "vitest";

import { grnDetailToFormValues } from "@/features/grn/model/grn-form-mappers";
import type { GrnDetail } from "@/features/grn/model/grn.types";

const baseGrn: GrnDetail = {
  id: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  grnNumber: "grn-001",
  supplierId: "33333333-3333-4333-8333-333333333333",
  invoiceNumber: "4500/2026-27",
  invoiceDate: "2026-12-05T00:00:00Z",
  status: "draft",
  revisionNo: 0,
  submittedAt: null,
  cancelledAt: null,
  createdAt: "2026-12-12T00:00:00Z",
  updatedAt: "2026-12-12T00:00:00Z",
  supplierName: "Acme",
  createdByName: "Owner",
  lines: [
    {
      lineNo: 1,
      itemId: "44444444-4444-4444-8444-444444444444",
      facilityId: "55555555-5555-4555-8555-555555555555",
      qty: "2.000",
      revisionNo: 0,
      itemName: "Lamp",
      skuCode: "SKU-1",
      brand: null,
      uom: "PCS",
      facilityName: "Store",
    },
  ],
  revisions: [],
};

describe("grnDetailToFormValues", () => {
  it("maps header and line fields for the edit form", () => {
    expect(grnDetailToFormValues(baseGrn)).toEqual({
      supplierId: baseGrn.supplierId,
      supplierInvoiceNo: "4500/2026-27",
      invoiceDate: "2026-12-05",
      lines: [
        {
          itemId: baseGrn.lines[0].itemId,
          facilityId: baseGrn.lines[0].facilityId,
          qty: "2",
        },
      ],
    });
  });
});