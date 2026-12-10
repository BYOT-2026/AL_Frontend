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

  it("exposes buying suppliers behind master.view", () => {
    const buying = moduleNavOptionsFor("buying");
    expect(buying.some((item) => item.href === BUYING_SUPPLIERS_ROUTE)).toBe(
      true
    );
    expect(buying.every((item) => item.permission === "master.view")).toBe(true);
  });

  it("gates facilities behind facilities.manage", () => {
    const stock = moduleNavOptionsFor("stock");
    const facilities = stock.find((item) => item.id === "stock-facilities");
    expect(facilities?.permission).toBe("facilities.manage");
  });
});