import { describe, expect, it } from "vitest";

import {
  stockAdjustmentFormSchema,
  stockAdjustmentFormToCreateRequest,
} from "@/features/stock-adjustment/model/stock-adjustment-form.schema";

describe("stockAdjustmentFormSchema", () => {
  it("accepts a selected tag when qty is negative", () => {
    const result = stockAdjustmentFormSchema.safeParse({
      facilityId: "11111111-1111-4111-8111-111111111111",
      itemId: "22222222-2222-4222-8222-222222222222",
      qtyDelta: "-2",
      reason: "Damaged",
      destination: "correction",
    });
    expect(result.success).toBe(true);
  });

  it("maps to create request wire shape", () => {
    const wire = stockAdjustmentFormToCreateRequest(
      {
        facilityId: "11111111-1111-4111-8111-111111111111",
        itemId: "22222222-2222-4222-8222-222222222222",
        qtyDelta: "4.000",
        reason: "Found stock",
        destination: null,
      },
      "idem-single-form"
    );
    expect(wire).toEqual({
      facility_id: "11111111-1111-4111-8111-111111111111",
      item_id: "22222222-2222-4222-8222-222222222222",
      qty_delta: "4.000",
      reason: "Found stock",
      destination: null,
      idempotency_key: "idem-single-form",
    });
  });
});