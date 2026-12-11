import { describe, expect, it } from "vitest";

import { formatSupplierGstStatus } from "@/features/supplier/model/format-supplier-gst-status";

describe("formatSupplierGstStatus", () => {
  it("formats known gst_type values", () => {
    expect(formatSupplierGstStatus("regular")).toBe("Regular");
    expect(formatSupplierGstStatus("unregistered")).toBe("Unregistered");
  });

  it("shows em dash when unset", () => {
    expect(formatSupplierGstStatus(null)).toBe("—");
    expect(formatSupplierGstStatus("")).toBe("—");
  });
});