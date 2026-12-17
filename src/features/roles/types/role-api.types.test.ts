import { describe, expect, it } from "vitest";

import {
  parseRoleListResponse,
  roleListResponseDtoSchema,
} from "@/features/roles/types/role-api.types";

/** Sample from live GET http://localhost:8080/api/v1/roles */
const LIVE_ROLES_RESPONSE = {
  items: [
    {
      id: "01a25a24-2195-7e2b-9b79-ed8461cc7728",
      code: "owner",
      name: "Owner",
      is_system: true,
      status: "active",
      permissions: [
        "grn.manage",
        "login.view",
        "master.edit",
        "master.view",
        "roles.manage",
        "users.manage",
      ],
      superior_roles: [],
    },
    {
      id: "01a25a24-2197-7c01-89b4-71a879bba79b",
      code: "sales_rep",
      name: "Sales representative",
      is_system: true,
      status: "active",
      permissions: ["master.view", "sales_order.create", "stock.view"],
      superior_roles: ["owner", "sales_manager"],
    },
  ],
} as const;

describe("roleListResponseDtoSchema", () => {
  it("accepts the live list roles payload", () => {
    const parsed = roleListResponseDtoSchema.parse(LIVE_ROLES_RESPONSE);
    expect(parsed.items[0]?.code).toBe("owner");
    expect(parsed.items[0]?.id).toBe("01a25a24-2195-7e2b-9b79-ed8461cc7728");
    expect(parsed.items[1]?.superior_roles).toEqual(["owner", "sales_manager"]);
  });
});

describe("parseRoleListResponse", () => {
  it("coerces numeric role ids from JSON numbers", () => {
    const items = parseRoleListResponse({
      items: [
        {
          id: 5,
          code: "custom",
          name: "Custom",
          is_system: false,
          status: "active",
          permissions: [],
          superior_roles: [],
        },
      ],
    });
    expect(items[0]?.id).toBe("5");
  });

  it("maps DTO fields to the app model", () => {
    const items = parseRoleListResponse(LIVE_ROLES_RESPONSE);
    expect(items[0]).toEqual({
      id: "01a25a24-2195-7e2b-9b79-ed8461cc7728",
      code: "owner",
      name: "Owner",
      isSystem: true,
      status: "active",
      permissions: LIVE_ROLES_RESPONSE.items[0].permissions,
      superiorRoles: [],
    });
    expect(items[1]?.superiorRoles).toEqual(["owner", "sales_manager"]);
  });
});