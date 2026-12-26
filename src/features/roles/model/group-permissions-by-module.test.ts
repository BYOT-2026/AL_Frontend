import { describe, expect, it } from "vitest";

import {
  filterPermissionModuleGroups,
  groupPermissionsByModule,
  permissionDisplayLabel,
  permissionModuleId,
} from "@/features/roles/model/group-permissions-by-module";

describe("permissionModuleId", () => {
  it("maps login.view to the dashboard module", () => {
    expect(permissionModuleId("login.view")).toBe("dashboard");
  });

  it("uses the key prefix for other permissions", () => {
    expect(permissionModuleId("dashboard.view")).toBe("dashboard");
    expect(permissionModuleId("users.manage")).toBe("users");
  });
});

describe("groupPermissionsByModule", () => {
  it("places login.view inside the Dashboard group", () => {
    const groups = groupPermissionsByModule([
      { key: "dashboard.view", description: "View dashboard", isVisible: true },
      { key: "login.view", description: "View first daily logins", isVisible: true },
      { key: "users.manage", description: "Manage users", isVisible: true },
    ]);

    expect(groups.map((g) => g.moduleId)).toEqual(["dashboard", "users"]);
    const dashboardGroup = groups.find((g) => g.moduleId === "dashboard");
    expect(dashboardGroup?.label).toBe("Dashboard");
    expect(dashboardGroup?.items.map((item) => item.key)).toEqual([
      "dashboard.view",
      "login.view",
    ]);
  });
});

describe("permissionDisplayLabel", () => {
  it("maps dashboard and login keys to friendly labels and falls back for others", () => {
    expect(permissionDisplayLabel("dashboard.view")).toBe("dashboard.access");
    expect(permissionDisplayLabel("dashboard.delivery_payment_status.view")).toBe(
      "dashboard.payment_status"
    );
    expect(permissionDisplayLabel("dashboard.inventory_pulse.view")).toBe(
      "dashboard.inventory_and_procurement"
    );
    expect(permissionDisplayLabel("dashboard.leakage.view")).toBe(
      "dashboard.returns_and_stock_losses"
    );
    expect(permissionDisplayLabel("dashboard.money_snapshot.view")).toBe(
      "dashboard.money_snapshot"
    );
    expect(permissionDisplayLabel("dashboard.overdue_samples.view")).toBe(
      "dashboard.overdue_samples"
    );
    expect(permissionDisplayLabel("dashboard.rep_performance.view")).toBe(
      "dashboard.performance"
    );
    expect(permissionDisplayLabel("dashboard.stuck_sales_orders.view")).toBe(
      "dashboard.pending_sales_order"
    );
    expect(permissionDisplayLabel("dashboard.unmapped_tally.view")).toBe(
      "dashboard.uninvoiced_orders"
    );
    expect(permissionDisplayLabel("login.view")).toBe("dashboard.attendance");
    expect(permissionDisplayLabel("users.manage")).toBe("users.manage");
  });

  it("matches display labels when filtering module groups", () => {
    const groups = groupPermissionsByModule([
      {
        key: "login.view",
        description: "View first daily logins",
        isVisible: true,
      },
    ]);
    const filtered = filterPermissionModuleGroups(groups, {
      search: "attendance",
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.items[0]?.key).toBe("login.view");
  });
});
