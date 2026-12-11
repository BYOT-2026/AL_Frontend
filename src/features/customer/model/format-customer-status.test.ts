import { describe, expect, it } from "vitest";

import { formatCustomerStatus } from "@/features/customer/model/format-customer-status";

describe("formatCustomerStatus", () => {
  it("labels active and disabled", () => {
    expect(formatCustomerStatus("active")).toBe("Active");
    expect(formatCustomerStatus("disabled")).toBe("Disabled");
    expect(formatCustomerStatus("inactive")).toBe("Disabled");
  });
});