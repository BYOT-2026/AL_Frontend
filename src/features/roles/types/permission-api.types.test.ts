import { describe, expect, it } from "vitest";

import {
  parsePermissionListResponse,
  permissionsForRolePicker,
} from "@/features/roles/types/permission-api.types";

describe("parsePermissionListResponse", () => {
  it("maps is_visible from the API", () => {
    const items = parsePermissionListResponse({
      items: [
        { key: "stock.adjust", description: "Adjust", is_visible: true },
        { key: "stock.view", description: "View", is_visible: false },
      ],
    });
    expect(items[0]?.isVisible).toBe(true);
    expect(items[1]?.isVisible).toBe(false);
  });
});

describe("permissionsForRolePicker", () => {
  it("keeps only visible catalogue rows", () => {
    const items = parsePermissionListResponse({
      items: [
        { key: "stock.adjust", description: "", is_visible: true },
        { key: "stock.view", description: "", is_visible: false },
        { key: "users.manage", description: "", is_visible: true },
      ],
    });
    expect(permissionsForRolePicker(items).map((item) => item.key)).toEqual([
      "stock.adjust",
      "users.manage",
    ]);
  });
});