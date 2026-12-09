import { describe, expect, it } from "vitest";

import {
  rolePermissionsUpdateSchema,
  updateRoleRequestSchema,
} from "@/features/roles/types/role-mutation.types";

describe("rolePermissionsUpdateSchema", () => {
  it("accepts a non-empty permissions list", () => {
    expect(
      rolePermissionsUpdateSchema.parse({
        permissions: ["users.manage", "roles.manage"],
      })
    ).toEqual({
      permissions: ["users.manage", "roles.manage"],
    });
  });

  it("rejects an empty permissions list", () => {
    expect(() =>
      rolePermissionsUpdateSchema.parse({ permissions: [] })
    ).toThrow();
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
});