import { describe, expect, it } from "vitest";

import {
  STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE,
  createEmptyStockAdjustmentLine,
  formatIsoDateLocal,
  parseIsoDateLocal,
  stockAdjustmentBatchFormSchema,
  stockAdjustmentBatchHasInvalidAfterQty,
  stockAdjustmentLineToCreateRequest,
} from "@/features/stock-adjustment/model/stock-adjustment-batch.schema";

const IDEM = "test-idempotency-key";

function line(
  patch: Partial<Parameters<typeof stockAdjustmentLineToCreateRequest>[0]> = {}
) {
  return {
    itemId: "22222222-2222-4222-8222-222222222222",
    facilityId: "11111111-1111-4111-8111-111111111111",
    actualQty: "12",
    remarks: "Count",
    destination: "correction" as string | null,
    idempotencyKey: IDEM,
    ...patch,
  };
}

describe("iso date local helpers", () => {
  it("round-trips calendar dates", () => {
    const date = new Date(2026, 11, 11);
    expect(formatIsoDateLocal(date)).toBe("2026-12-11");
    expect(parseIsoDateLocal("2026-12-11")?.getDate()).toBe(11);
    expect(parseIsoDateLocal("not-a-date")).toBeUndefined();
  });
});

describe("stockAdjustmentBatchFormSchema", () => {
  it("requires at least one filled line", () => {
    const result = stockAdjustmentBatchFormSchema.safeParse({
      adjustmentDate: "2026-12-11",
      lines: [
        {
          itemId: "",
          facilityId: "",
          actualQty: "",
          remarks: "",
          destination: null,
          idempotencyKey: IDEM,
        },
      ],
    });
    expect(result.success).toBe(false);
  });
});

describe("stockAdjustmentLineToCreateRequest", () => {
  it("assigns a stable idempotency key per empty line", () => {
    const a = createEmptyStockAdjustmentLine();
    const b = createEmptyStockAdjustmentLine();
    expect(a.idempotencyKey).toBeTruthy();
    expect(b.idempotencyKey).toBeTruthy();
    expect(a.idempotencyKey).not.toBe(b.idempotencyKey);
  });

  it("reuses the line idempotency key on each build (safe retry)", () => {
    const row = line();
    const first = stockAdjustmentLineToCreateRequest(row, "10");
    const second = stockAdjustmentLineToCreateRequest(row, "10");
    expect(first.ok && second.ok).toBe(true);
    if (first.ok && second.ok) {
      expect(first.request.idempotency_key).toBe(IDEM);
      expect(second.request.idempotency_key).toBe(IDEM);
    }
  });

  it("computes qty delta from actual and system qty", () => {
    const built = stockAdjustmentLineToCreateRequest(line(), "10");
    expect(built.ok).toBe(true);
    if (built.ok) {
      expect(built.request.qty_delta).toBe("2");
      expect(built.request.idempotency_key).toBe(IDEM);
    }
  });

  it("flags zero or negative after qty", () => {
    expect(
      stockAdjustmentBatchHasInvalidAfterQty([
        line({ actualQty: "0", destination: "wastage", remarks: "Test" }),
      ])
    ).toBe(true);
  });

  it("rejects non-wastage tags when stock decreases", () => {
    const built = stockAdjustmentLineToCreateRequest(
      line({ actualQty: "5", remarks: "Shrinkage" }),
      "10"
    );
    expect(built.ok).toBe(false);
  });

  it("rejects wastage or RTV when stock increases", () => {
    const built = stockAdjustmentLineToCreateRequest(
      line({ destination: "wastage", remarks: "Found stock" }),
      "10"
    );
    expect(built.ok).toBe(false);
  });

  it("sends the selected adjustment tag on the create request", () => {
    const builtIncrease = stockAdjustmentLineToCreateRequest(
      line({ destination: "Correction", remarks: "Found stock" }),
      "10"
    );
    expect(builtIncrease.ok).toBe(true);
    if (builtIncrease.ok) {
      expect(builtIncrease.request.qty_delta).toBe("2");
      expect(builtIncrease.request.destination).toBe("correction");
    }

    const builtDecrease = stockAdjustmentLineToCreateRequest(
      line({ actualQty: "5", destination: "wastage", remarks: "Shrinkage" }),
      "10"
    );
    expect(builtDecrease.ok).toBe(true);
    if (builtDecrease.ok) {
      expect(builtDecrease.request.qty_delta).toBe("-5");
      expect(builtDecrease.request.destination).toBe("wastage");
    }
  });

  it("rejects lines without tag or remarks", () => {
    const missingTag = stockAdjustmentLineToCreateRequest(
      line({ destination: null, remarks: "Damaged", actualQty: "5" }),
      "10"
    );
    expect(missingTag.ok).toBe(false);

    const missingRemarks = stockAdjustmentLineToCreateRequest(
      line({ remarks: "", actualQty: "5" }),
      "10"
    );
    expect(missingRemarks.ok).toBe(false);
  });

  it("rejects zero after qty on create request", () => {
    const built = stockAdjustmentLineToCreateRequest(
      line({ actualQty: "0", destination: "wastage", remarks: "Test" }),
      "10"
    );
    expect(built.ok).toBe(false);
    if (!built.ok) {
      expect(built.message).toBe(STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE);
    }
  });
});

describe("stockAdjustmentBatchFormSchema line fields", () => {
  const baseLine = line({ actualQty: "5", destination: "wastage", remarks: "Cycle count" });

  it("requires adjustment tag and remarks on active lines", () => {
    const missingTag = stockAdjustmentBatchFormSchema.safeParse({
      adjustmentDate: "2026-12-11",
      lines: [{ ...baseLine, destination: null }],
    });
    expect(missingTag.success).toBe(false);

    const missingRemarks = stockAdjustmentBatchFormSchema.safeParse({
      adjustmentDate: "2026-12-11",
      lines: [{ ...baseLine, remarks: "" }],
    });
    expect(missingRemarks.success).toBe(false);
  });
});

describe("stockAdjustmentBatchFormSchema after qty", () => {
  const baseLine = line({ destination: "wastage", remarks: "Cycle count" });

  it("rejects negative after qty", () => {
    const result = stockAdjustmentBatchFormSchema.safeParse({
      adjustmentDate: "2026-12-11",
      lines: [{ ...baseLine, actualQty: "-1" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects zero after qty", () => {
    const result = stockAdjustmentBatchFormSchema.safeParse({
      adjustmentDate: "2026-12-11",
      lines: [{ ...baseLine, actualQty: "0" }],
    });
    expect(result.success).toBe(false);
  });
});