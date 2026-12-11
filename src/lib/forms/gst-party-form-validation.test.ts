import { describe, expect, it } from "vitest";
import { z } from "zod";

import { refineGstPartyForm } from "@/lib/forms/gst-party-form-validation";

const base = {
  gstType: "",
  gstin: "",
  address: "",
  state: "",
  pincode: "",
  country: "India",
};

function parseWithRefine(values: typeof base) {
  return z
    .object({
      gstType: z.string(),
      gstin: z.string(),
      address: z.string(),
      state: z.string(),
      pincode: z.string(),
      country: z.string(),
    })
    .superRefine(refineGstPartyForm)
    .safeParse(values);
}

describe("refineGstPartyForm", () => {
  it("requires GST registration", () => {
    const result = parseWithRefine(base);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "gstType")).toBe(
        true
      );
    }
  });

  it("allows unregistered without address fields", () => {
    const result = parseWithRefine({ ...base, gstType: "unregistered" });
    expect(result.success).toBe(true);
  });

  it("requires tax and address fields when registered", () => {
    const result = parseWithRefine({ ...base, gstType: "regular" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path[0]);
      expect(paths).toContain("gstin");
      expect(paths).toContain("address");
      expect(paths).toContain("state");
      expect(paths).toContain("pincode");
    }
  });

  it("rejects Karnataka when country is Other", () => {
    const result = parseWithRefine({
      ...base,
      gstType: "regular",
      gstin: "29AAAAA0000A1Z5",
      address: "Line 1",
      state: "Karnataka",
      pincode: "560001",
      country: "Other",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "state")).toBe(true);
    }
  });

  it("allows Other state when country is Other", () => {
    const result = parseWithRefine({
      gstType: "regular",
      gstin: "29AAAAA0000A1Z5",
      address: "Line 1",
      state: "Other",
      pincode: "560001",
      country: "Other",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid state when registered in India", () => {
    const result = parseWithRefine({
      ...base,
      gstType: "regular",
      gstin: "29AAAAA0000A1Z5",
      address: "Line 1",
      state: "KA",
      pincode: "560001",
      country: "India",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "state")).toBe(true);
    }
  });

  it("passes when registered and fields are filled", () => {
    const result = parseWithRefine({
      gstType: "regular",
      gstin: "29AAAAA0000A1Z5",
      address: "Line 1",
      state: "Karnataka",
      pincode: "560001",
      country: "India",
    });
    expect(result.success).toBe(true);
  });
});