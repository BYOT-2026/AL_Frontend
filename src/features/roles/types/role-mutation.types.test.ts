import { describe, expect, it } from "vitest";

import { updateRoleRequestSchema } from "@/features/roles/types/role-mutation.types";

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