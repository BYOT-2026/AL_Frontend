import { describe, expect, it } from "vitest";

import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import { filterRolesBySearch } from "@/features/roles/model/filter-roles-by-search";

const roles: RoleApiItem[] = [
  {
    id: "1",
    code: "owner",
    name: "Owner",
    isSystem: true,
    status: "active",
    permissions: ["users.manage", "roles.manage"],
    superiorRoles: [],
  },
  {
    id: "2",
    code: "sales_rep",
    name: "Sales rep",
    isSystem: false,
    status: "disabled",
    permissions: ["sales_order.create"],
    superiorRoles: ["owner"],
  },
];

describe("filterRolesBySearch", () => {
  it("returns all roles when query is empty", () => {
    expect(filterRolesBySearch(roles, "")).toHaveLength(2);
    expect(filterRolesBySearch(roles, "   ")).toHaveLength(2);
  });

  it("matches role name and code", () => {
    expect(filterRolesBySearch(roles, "sales")).toHaveLength(1);
    expect(filterRolesBySearch(roles, "sales_rep")).toHaveLength(1);
  });

  it("matches permission keys", () => {
    expect(filterRolesBySearch(roles, "sales_order.create")).toHaveLength(1);
    expect(filterRolesBySearch(roles, "roles.manage")).toHaveLength(1);
  });

  it('matches "edit" by row action, not permission substrings', () => {
    expect(filterRolesBySearch(roles, "edit")).toHaveLength(2);
  });

  it("does not match permission segments inside unrelated words", () => {
    const withCredit: RoleApiItem[] = [
      {
        id: "3",
        code: "billing",
        name: "Billing",
        isSystem: true,
        status: "active",
        permissions: ["invoice.credit_note"],
        superiorRoles: [],
      },
    ];
    expect(filterRolesBySearch(withCredit, "edit")).toHaveLength(1);
  });

  it("matches status tokens exactly", () => {
    expect(filterRolesBySearch(roles, "disabled")).toHaveLength(1);
    expect(filterRolesBySearch(roles, "active")).toHaveLength(1);
  });

  it("requires every token to match", () => {
    expect(filterRolesBySearch(roles, "sales sales_order")).toHaveLength(1);
    expect(filterRolesBySearch(roles, "owner xyznomatch")).toHaveLength(0);
  });
});