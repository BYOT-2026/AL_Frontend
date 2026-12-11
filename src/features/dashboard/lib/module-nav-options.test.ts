import { describe, expect, it } from "vitest";

import {
  isMasterModuleNavId,
  moduleNavOptionsFor,
} from "@/features/dashboard/lib/module-nav-options";
import { BUYING_SUPPLIERS_ROUTE } from "@/lib/routes/master-routes";

describe("module-nav-options", () => {
  it("recognises master module ids", () => {
    expect(isMasterModuleNavId("crm")).toBe(true);
    expect(isMasterModuleNavId("overview")).toBe(false);
  });

  it("gates suppliers flyout on suppliers.manage", () => {
    const buying = moduleNavOptionsFor("buying");
    expect(buying.some((item) => item.href === BUYING_SUPPLIERS_ROUTE)).toBe(
      true
    );
    expect(buying[0]?.permission).toBe("suppliers.manage");
  });

  it("gates facilities behind facilities.manage", () => {
    const stock = moduleNavOptionsFor("stock");
    const facilities = stock.find((item) => item.id === "stock-facilities");
    expect(facilities?.permission).toBe("facilities.manage");
  });

  it("shows inventory flyout without a permission key", () => {
    const stock = moduleNavOptionsFor("stock");
    const inventory = stock.find((item) => item.id === "stock-inventory");
    expect(inventory?.permission).toBeUndefined();
  });
});