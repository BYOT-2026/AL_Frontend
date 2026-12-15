import { describe, expect, it } from "vitest";

import { headerBreadcrumbSegmentsForPathname } from "@/lib/navigation/header-breadcrumb-segments";
import {
  BUYING_GRNS_NEW_ROUTE,
  BUYING_GRNS_ROUTE,
  STOCK_INVENTORY_ADJUSTMENTS_NEW_ROUTE,
  STOCK_INVENTORY_ROUTE,
  STOCK_INVENTORY_TRANSFERS_NEW_ROUTE,
} from "@/lib/routes/master-routes";

describe("headerBreadcrumbSegmentsForPathname", () => {
  it("links module only on a registry list page", () => {
    expect(headerBreadcrumbSegmentsForPathname(STOCK_INVENTORY_ROUTE)).toEqual([
      { label: "Stock", href: STOCK_INVENTORY_ROUTE },
      { label: "Inventory" },
    ]);
  });

  it("appends nested adjustment create without replacing the inventory trail", () => {
    const segments = headerBreadcrumbSegmentsForPathname(
      STOCK_INVENTORY_ADJUSTMENTS_NEW_ROUTE
    );
    expect(segments?.map((row) => row.label)).toEqual([
      "Stock",
      "Inventory",
      "New Adjustment",
    ]);
    expect(segments?.[0]?.href).toBe(STOCK_INVENTORY_ROUTE);
    expect(segments?.[1]?.href).toContain("tab=adjustments");
    expect(segments?.[2]?.href).toBeUndefined();
  });

  it("appends nested transfer create", () => {
    const segments = headerBreadcrumbSegmentsForPathname(
      STOCK_INVENTORY_TRANSFERS_NEW_ROUTE
    );
    expect(segments?.map((row) => row.label)).toEqual([
      "Stock",
      "Inventory",
      "New Transfer",
    ]);
    expect(segments?.[1]?.href).toContain("tab=transfers");
  });

  it("appends GRN create under buying", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(BUYING_GRNS_NEW_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["Buying", "GRN", "New"]);
    expect(
      headerBreadcrumbSegmentsForPathname(BUYING_GRNS_NEW_ROUTE)?.[1]?.href
    ).toBe(BUYING_GRNS_ROUTE);
  });

  it("returns null for unknown routes", () => {
    expect(headerBreadcrumbSegmentsForPathname("/unknown")).toBeNull();
  });
});