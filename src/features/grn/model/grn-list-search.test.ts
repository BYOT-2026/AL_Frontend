import { describe, expect, it } from "vitest";

import { grnMatchesListSearch } from "@/features/grn/model/grn-list-search";
import type { GrnDetail } from "@/features/grn/model/grn.types";

const baseGrn: GrnDetail = {
  id: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  grnNumber: "GRN-007",
  supplierId: "33333333-3333-4333-8333-333333333333",
  supplierName: "Signify",
  invoiceNumber: "72061893",
  invoiceDate: "2026-12-03",
  status: "submitted",
  revisionNo: 0,
  submittedAt: null,
  cancelledAt: null,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-01T00:00:00Z",
  createdByName: "Ada",
  lines: [],
  revisions: [],
};

describe("grnMatchesListSearch", () => {
  it("matches supplier name tokens", () => {
    expect(grnMatchesListSearch(baseGrn, "signi")).toBe(true);
    expect(grnMatchesListSearch(baseGrn, "signify")).toBe(true);
  });

  it("matches GRN number and invoice together", () => {
    expect(grnMatchesListSearch(baseGrn, "grn 7206")).toBe(true);
  });

  it("rejects unrelated queries", () => {
    expect(grnMatchesListSearch(baseGrn, "acme")).toBe(false);
  });
});