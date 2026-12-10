import { describe, expect, it } from "vitest";

import { resolveRoleDisplayName } from "@/features/users/model/resolve-role-display-name";
import type { RoleOption } from "@/features/users/types/role-option";

const roles: RoleOption[] = [
  { code: "owner", name: "Owner" },
  { code: "sales_rep", name: "Sales Representative" },
];

describe("resolveRoleDisplayName", () => {
  it("uses the role catalogue name when present", () => {
    expect(resolveRoleDisplayName("sales_rep", roles)).toBe(
      "Sales Representative"
    );
  });

  it("falls back to the wire code", () => {
    expect(resolveRoleDisplayName("warehouse_lead", roles)).toBe(
      "warehouse_lead"
    );
  });
});