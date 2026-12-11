import { describe, expect, it } from "vitest";

import {
  brandNameExistsCaseInsensitive,
  brandNameToWire,
  formatBrandForDisplay,
  mergeBrandNamesUnique,
  resolveCanonicalBrandName,
} from "@/lib/masters/brand/brand-name";

describe("brand name uniqueness", () => {
  const known = ["Arkah", "Philips"];

  it("resolves known brands to wire lowercase", () => {
    expect(resolveCanonicalBrandName(known, "arkah")).toBe("arkah");
    expect(resolveCanonicalBrandName(known, "PHILIPS")).toBe("philips");
    expect(resolveCanonicalBrandName(known, "  Philips  ")).toBe("philips");
    expect(resolveCanonicalBrandName(known, "Osram")).toBeUndefined();
  });

  it("formats brand labels for display", () => {
    expect(formatBrandForDisplay("philips")).toBe("Philips");
    expect(formatBrandForDisplay("  other  ")).toBe("Other");
  });

  it("detects existing brands", () => {
    expect(brandNameExistsCaseInsensitive(known, "ARKAH")).toBe(true);
    expect(brandNameExistsCaseInsensitive(known, "Siemens")).toBe(false);
  });

  it("merges lists without case duplicates", () => {
    expect(
      mergeBrandNamesUnique(["Arkah", "Philips"], ["arkah", "Osram"], "PHILIPS")
    ).toEqual(["Arkah", "Osram", "Philips"]);
  });

  it("trims and lowercases brand on wire", () => {
    expect(brandNameToWire("  Arkah  ")).toBe("arkah");
    expect(brandNameToWire("PHILIPS")).toBe("philips");
    expect(brandNameToWire("")).toBeNull();
    expect(brandNameToWire(undefined)).toBeNull();
  });
});