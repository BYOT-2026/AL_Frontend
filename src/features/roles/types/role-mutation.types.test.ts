import { describe, expect, it } from "vitest";

import {
  createRoleRequestSchema,
  updateRoleRequestSchema,
} from "@/features/roles/types/role-mutation.types";

describe("createRoleRequestSchema", () => {
  it("allows an empty permissions list", () => {
    expect(
      createRoleRequestSchema.parse({
        code: "sales_rep",
        name: "Sales rep",
        permissions: [],
      })
    ).toEqual({
      code: "sales_rep",
      name: "Sales rep",
      permissions: [],
      superior_roles: [],
    });
  });
});

describe("updateRoleRequestSchema", () => {
  it("allows name and superior_roles without permissions", () => {
    expect(
      updateRoleRequestSchema.parse({
        name: "Sales rep",
        superior_roles: ["owner"],
      })
    ).toEqual({
      name: "Sales rep",
      superior_roles: ["owner"],
    });
  });

  it("accepts permissions with name and superior_roles for PATCH", () => {
    expect(
      updateRoleRequestSchema.parse({
        name: "Sales rep",
        permissions: ["users.manage", "roles.manage"],
        superior_roles: ["owner"],
      })
    ).toEqual({
      name: "Sales rep",
      permissions: ["users.manage", "roles.manage"],
      superior_roles: ["owner"],
    });
  });

  it("accepts optional status for PATCH", () => {
    expect(
      updateRoleRequestSchema.parse({
        name: "Sales rep",
        status: "disabled",
      })
    ).toEqual({
      name: "Sales rep",
      status: "disabled",
    });
  });
});