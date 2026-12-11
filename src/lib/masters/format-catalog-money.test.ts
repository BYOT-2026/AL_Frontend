import { describe, expect, it } from "vitest";

import {
  catalogMoneyToWire,
  formatCatalogMoneyForDisplay,
} from "@/lib/masters/format-catalog-money";

describe("formatCatalogMoneyForDisplay", () => {
  it("drops trailing zeros for UI", () => {
    expect(formatCatalogMoneyForDisplay("18.00")).toBe("18");
    expect(formatCatalogMoneyForDisplay("1250.00")).toBe("1250");
  });
});

describe("catalogMoneyToWire", () => {
  it("pads decimals for API wire", () => {
    expect(catalogMoneyToWire("18")).toBe("18.00");
    expect(catalogMoneyToWire("12.5")).toBe("12.50");
    expect(catalogMoneyToWire("")).toBeNull();
  });
});