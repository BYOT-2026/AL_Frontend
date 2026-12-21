import { beforeEach, describe, expect, it, vi } from "vitest";

import { createStockAdjustmentsBatch } from "@/features/stock-adjustment/api/create-stock-adjustments-batch";
import { createApiError } from "@/lib/api/errors";

vi.mock("@/features/stock-adjustment/api/create-stock-adjustment", () => ({
  createStockAdjustment: vi.fn(),
}));

import { createStockAdjustment } from "@/features/stock-adjustment/api/create-stock-adjustment";

const request = {
  facility_id: "11111111-1111-4111-8111-111111111111",
  item_id: "22222222-2222-4222-8222-222222222222",
  qty_delta: "1",
  reason: "Count",
  destination: null,
  idempotency_key: "idem-test-1",
};

describe("createStockAdjustmentsBatch", () => {
  beforeEach(() => {
    vi.mocked(createStockAdjustment).mockReset();
  });

  it("runs all creates in parallel and returns per-row outcomes", async () => {
    vi.mocked(createStockAdjustment)
      .mockResolvedValueOnce({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        companyId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        facilityId: request.facility_id,
        itemId: request.item_id,
        qtyDelta: "1",
        reason: "Count",
        destination: null,
        reference: "ADJ-001",
        createdAt: "2026-01-01T00:00:00Z",
        createdBy: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        itemName: null,
        skuCode: null,
        brand: null,
        uom: null,
        facilityName: null,
        createdByName: null,
        itemStatus: null,
      })
      .mockRejectedValueOnce(
        createApiError({
          category: "validation",
          code: "STOCK_WOULD_GO_NEGATIVE",
          message: "Stock would go negative",
          retryable: false,
        })
      );

    const results = await createStockAdjustmentsBatch([
      { index: 0, request },
      { index: 2, request },
    ]);

    expect(createStockAdjustment).toHaveBeenCalledTimes(2);
    expect(results).toEqual([
      { kind: "success", index: 0, adjustment: expect.any(Object) },
      {
        kind: "error",
        index: 2,
        message: expect.stringContaining("negative"),
      },
    ]);
  });
});