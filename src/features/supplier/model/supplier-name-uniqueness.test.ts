import { describe, expect, it } from "vitest";

import {
  isSupplierNameTaken,
  supplierNameKey,
} from "@/features/supplier/model/supplier-name-uniqueness";

describe("supplier name uniqueness (UI)", () => {
  it("normalizes for case-insensitive compare", () => {
    expect(supplierNameKey("  Acme Lights  ")).toBe("acme lights");
  });

  it("detects duplicates in the local list", () => {
    const names = ["Acme Lights", "Other Co"];
    expect(isSupplierNameTaken("acme lights", names)).toBe(true);
    expect(isSupplierNameTaken("New Co", names)).toBe(false);
  });

  it("ignores the name being edited", () => {
    const names = ["Acme Lights"];
    expect(
      isSupplierNameTaken("Acme Lights", names, { ignoreName: "Acme Lights" })
    ).toBe(false);
  });
});