import { describe, expect, it } from "vitest";

import {
  grnFormDefaults,
  grnFormSchema,
  grnFormToApiLines,
} from "@/features/grn/model/grn-form.schema";

describe("grnFormToApiLines", () => {
  it("maps form lines to OpenAPI line requests", () => {
    const lines = grnFormToApiLines([
      {
        itemId: "11111111-1111-4111-8111-111111111111",
        facilityId: "22222222-2222-4222-8222-222222222222",
        qty: "4",
      },
      { itemId: "", facilityId: "", qty: "" },
    ]);

    expect(lines).toEqual([
      {
        item_id: "11111111-1111-4111-8111-111111111111",
        facility_id: "22222222-2222-4222-8222-222222222222",
        qty: "4",
      },
    ]);
  });
});

describe("grnFormSchema", () => {
  it("requires supplier, invoice, and at least one complete line", () => {
    const parsed = grnFormSchema.safeParse(grnFormDefaults());
    expect(parsed.success).toBe(false);
  });
});