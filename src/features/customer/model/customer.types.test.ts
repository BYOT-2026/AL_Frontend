import { describe, expect, it } from "vitest";

import {
  customerListResponseDtoSchema,
  normalizeCustomer,
} from "@/features/customer/model/customer.types";

describe("customerListResponseDtoSchema", () => {
  it("accepts the current OpenAPI customer list shape", () => {
    const parsed = customerListResponseDtoSchema.safeParse({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          company_id: "22222222-2222-4222-8222-222222222222",
          lead_id: null,
          name: "Acme Corp",
          phone: "9845012345",
          email: null,
          address: null,
          gstin: null,
          state: "Karnataka",
          pincode: "560001",
          country: "India",
          gst_type: "unregistered",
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

    expect(normalizeCustomer(parsed.data.items[0]!)).toMatchObject({
      name: "Acme Corp",
      address: null,
      gstType: "unregistered",
    });
  });
});