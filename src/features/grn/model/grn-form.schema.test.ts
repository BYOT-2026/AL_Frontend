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

  it("rejects duplicate item at the same facility", () => {
    const itemId = "11111111-1111-4111-8111-111111111111";
    const facilityId = "22222222-2222-4222-8222-222222222222";
    const parsed = grnFormSchema.safeParse({
      ...grnFormDefaults(facilityId),
      supplierId: "33333333-3333-4333-8333-333333333333",
      supplierInvoiceNo: "INV-1",
      invoiceDate: "2026-01-15",
      lines: [
        { itemId, facilityId, qty: "2" },
        { itemId, facilityId, qty: "3" },
      ],
    });

    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(
      parsed.error.issues.some((issue) => issue.path.join(".") === "lines")
    ).toBe(true);
  });

  it("allows the same item at different facilities", () => {
    const itemId = "11111111-1111-4111-8111-111111111111";
    const parsed = grnFormSchema.safeParse({
      ...grnFormDefaults(),
      supplierId: "33333333-3333-4333-8333-333333333333",
      supplierInvoiceNo: "INV-1",
      invoiceDate: "2026-01-15",
      lines: [
        {
          itemId,
          facilityId: "22222222-2222-4222-8222-222222222222",
          qty: "2",
        },
        {
          itemId,
          facilityId: "44444444-4444-4444-8444-444444444444",
          qty: "3",
        },
      ],
    });

    expect(parsed.success).toBe(true);
  });
});