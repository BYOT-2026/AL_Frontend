import { describe, expect, it } from "vitest";

import { formatStockTransferListReference } from "@/features/stock-transfer/model/stock-transfer-reference";

describe("formatStockTransferListReference", () => {
  it("uses server transfer number when present", () => {
    expect(
      formatStockTransferListReference(
        { transferNumber: "TRF-042" },
        { offset: 0, index: 0, total: 10 }
      )
    ).toBe("TRF-042");
    expect(
      formatStockTransferListReference(
        { transferNumber: "trf-042" },
        { offset: 0, index: 0, total: 10 }
      )
    ).toBe("TRF-042");
  });
});