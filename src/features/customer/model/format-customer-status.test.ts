import { describe, expect, it } from "vitest";

import { formatCustomerStatus } from "@/features/customer/model/format-customer-status";

describe("formatCustomerStatus", () => {
  it("labels known statuses", () => {
    expect(formatCustomerStatus("active")).toBe("Active");
    expect(formatCustomerStatus("inactive")).toBe("Inactive");
  });

  it("passes through unknown wire values", () => {
    expect(formatCustomerStatus("prospect")).toBe("prospect");
  });
});