import { describe, expect, it } from "vitest";

import { filterModuleNavOptionsForUser } from "@/features/dashboard/lib/filter-module-nav-options";
import { moduleNavOptionsFor } from "@/features/dashboard/lib/module-nav-options";
import type { PermissionKey } from "@/lib/permissions";

describe("filterModuleNavOptionsForUser", () => {
  it("keeps Inventory visible without stock permissions", () => {
    const filtered = filterModuleNavOptionsForUser(
      moduleNavOptionsFor("stock"),
      () => false
    );
    expect(filtered.some((option) => option.id === "stock-inventory")).toBe(
      true
    );
  });

  it("still hides permission-gated facilities", () => {
    const filtered = filterModuleNavOptionsForUser(
      moduleNavOptionsFor("stock"),
      (key: PermissionKey) => key !== "facilities.manage"
    );
    expect(filtered.some((option) => option.id === "stock-facilities")).toBe(
      false
    );
  });

  it("hides Dashboard when dashboard.view is missing and shows it when granted", () => {
    const withoutPermission = filterModuleNavOptionsForUser(
      moduleNavOptionsFor("overview"),
      (key: PermissionKey) => key !== "dashboard.view"
    );
    expect(
      withoutPermission.some((option) => option.id === "overview-dashboard")
    ).toBe(false);
    expect(
      withoutPermission.some((option) => option.id === "overview-workflow")
    ).toBe(true);

    const withPermission = filterModuleNavOptionsForUser(
      moduleNavOptionsFor("overview"),
      (key: PermissionKey) => key === "dashboard.view"
    );
    expect(
      withPermission.some((option) => option.id === "overview-dashboard")
    ).toBe(true);
  });
});
