import { describe, expect, it } from "vitest";

import {
  normalizeSupplier,
  supplierListResponseDtoSchema,
} from "@/features/supplier/model/supplier.types";

describe("supplierListResponseDtoSchema", () => {
  it("accepts the OpenAPI supplier list shape", () => {
    const parsed = supplierListResponseDtoSchema.safeParse({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          company_id: "22222222-2222-4222-8222-222222222222",
          name: "Wire Co",
          phone: "9845012345",
          email: null,
          address: null,
          gstin: null,
          state: "Karnataka",
          pincode: null,
          country: "India",
          gst_type: "regular",
          pan: null,
          status: "active",
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ],
      limit: 50,
      offset: 0,
      total: 1,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(normalizeSupplier(parsed.data.items[0]!).phone).toBe("9845012345");
    expect(normalizeSupplier(parsed.data.items[0]!).status).toBe("active");
  });

  it("defaults status when the API omits it", () => {
    const parsed = supplierListResponseDtoSchema.safeParse({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          company_id: "22222222-2222-4222-8222-222222222222",
          name: "Legacy Co",
          phone: "9845012345",
          email: null,
          address: null,
          gstin: null,
          state: null,
          pincode: null,
          country: null,
          gst_type: null,
          pan: null,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ],
      limit: 50,
      offset: 0,
      total: 1,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(normalizeSupplier(parsed.data.items[0]!).status).toBe("active");
  });

  it("maps disabled status from the wire", () => {
    const parsed = supplierListResponseDtoSchema.safeParse({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          company_id: "22222222-2222-4222-8222-222222222222",
          name: "Off Co",
          phone: "9845012345",
          email: null,
          address: null,
          gstin: null,
          state: null,
          pincode: null,
          country: null,
          gst_type: null,
          pan: null,
          status: "disabled",
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ],
      limit: 50,
      offset: 0,
      total: 1,
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(normalizeSupplier(parsed.data.items[0]!).status).toBe("disabled");
  });
});