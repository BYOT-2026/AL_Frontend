import { describe, expect, it } from "vitest";

import {
  DEFAULT_ENQUIRY_CANCEL_REASON_VALUES,
  ENQUIRY_CANCEL_REASON_SETTING_TYPE,
} from "@/lib/settings/enquiry-cancel-reason-setting";

describe("enquiry cancel reason settings", () => {
  it("uses reason_code setting type and default seed values", () => {
    expect(ENQUIRY_CANCEL_REASON_SETTING_TYPE).toBe("reason_code");
    expect(DEFAULT_ENQUIRY_CANCEL_REASON_VALUES).toEqual([
      "Price",
      "Delivery Time",
      "Product Unavailability",
      "Other",
    ]);
  });
});