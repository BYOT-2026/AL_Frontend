import { describe, expect, it } from "vitest";

import { formatStockOpsDocumentId } from "@/lib/inventory/format-stock-ops-document-id";

describe("formatStockOpsDocumentId", () => {
  it("uppercases naming-series ids from the API", () => {
    expect(formatStockOpsDocumentId("adj-001")).toBe("ADJ-001");
    expect(formatStockOpsDocumentId("  trf-042  ")).toBe("TRF-042");
  });
});