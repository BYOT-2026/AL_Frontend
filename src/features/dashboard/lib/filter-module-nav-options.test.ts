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
});