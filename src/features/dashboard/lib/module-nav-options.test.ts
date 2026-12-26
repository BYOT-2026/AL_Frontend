import { describe, expect, it } from "vitest";

import {
  isMasterModuleNavId,
  moduleNavOptionsFor,
} from "@/features/dashboard/lib/module-nav-options";
import {
  BUYING_GRNS_ROUTE,
  BUYING_SUPPLIERS_ROUTE,
} from "@/lib/routes/master-routes";

describe("module-nav-options", () => {
  it("recognises master module ids", () => {
    expect(isMasterModuleNavId("crm")).toBe(true);
    expect(isMasterModuleNavId("overview")).toBe(true);
  });

  it("gates GRN and suppliers flyout on manage keys", () => {
    const buying = moduleNavOptionsFor("buying");
    const grn = buying.find((item) => item.href === BUYING_GRNS_ROUTE);
    const suppliers = buying.find(
      (item) => item.href === BUYING_SUPPLIERS_ROUTE
    );
    expect(grn?.permission).toBe("grn.manage");
    expect(suppliers?.permission).toBe("suppliers.manage");
  });

  it("gates facilities behind facilities.manage", () => {
    const stock = moduleNavOptionsFor("stock");
    const facilities = stock.find((item) => item.id === "stock-facilities");
    expect(facilities?.permission).toBe("facilities.manage");
  });

  it("lists Workflow under Overview", () => {
    const overview = moduleNavOptionsFor("overview");
    const crm = moduleNavOptionsFor("crm");
    expect(overview.map((item) => item.label)).toEqual([
      "Dashboard",
      "Budget Allocation",
      "Workflow",
    ]);
    expect(overview.some((item) => item.id === "overview-workflow")).toBe(true);
    expect(crm.some((item) => item.id === "overview-workflow")).toBe(false);
    const dashboard = overview.find((item) => item.id === "overview-dashboard");
    expect(dashboard?.permission).toBe("dashboard.view");
  });

  it("shows inventory flyout without a permission key", () => {
    const stock = moduleNavOptionsFor("stock");
    const inventory = stock.find((item) => item.id === "stock-inventory");
    expect(inventory?.permission).toBeUndefined();
  });
});
