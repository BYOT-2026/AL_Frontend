import { describe, expect, it } from "vitest";

import { formatFacilityKind } from "@/features/facility/model/format-facility-kind";

describe("formatFacilityKind", () => {
  it("labels known kinds", () => {
    expect(formatFacilityKind("store")).toBe("Store");
    expect(formatFacilityKind("warehouse")).toBe("Warehouse");
  });
});