import { describe, expect, it } from "vitest";

import { filterUsersBySearch } from "@/features/users/model/filter-users-by-search";
import type { RoleOption } from "@/features/users/types/role-option";
import type { UserListItem } from "@/features/users/types/user-list-item";

const roles: RoleOption[] = [
  { code: "owner", name: "Owner" },
  { code: "sales_rep", name: "Sales rep" },
];

const users: UserListItem[] = [
  {
    id: "1",
    username: "owner",
    firstName: "Ada",
    lastName: "Owner",
    role: "owner",
    status: "active",
    phone: "9800000001",
  },
  {
    id: "2",
    username: "rep1",
    firstName: "Sal",
    lastName: "Rep",
    role: "sales_rep",
    status: "disabled",
    phone: null,
  },
];

describe("filterUsersBySearch", () => {
  it("returns all users when query is empty", () => {
    expect(filterUsersBySearch(users, "", roles)).toHaveLength(2);
    expect(filterUsersBySearch(users, "   ", roles)).toHaveLength(2);
  });

  it("matches username and name fields", () => {
    expect(filterUsersBySearch(users, "rep1", roles)).toHaveLength(1);
    expect(filterUsersBySearch(users, "sal rep", roles)).toHaveLength(1);
  });

  it("matches role code and display name with segments", () => {
    expect(filterUsersBySearch(users, "sales", roles)).toHaveLength(1);
    expect(filterUsersBySearch(users, "owner", roles)).toHaveLength(1);
    expect(filterUsersBySearch(users, "sales rep", roles)).toHaveLength(1);
  });

  it("matches status column exactly for active / disabled", () => {
    expect(filterUsersBySearch(users, "active", roles)).toHaveLength(1);
    expect(filterUsersBySearch(users, "disabled", roles)).toHaveLength(1);
    expect(filterUsersBySearch(users, "activ", roles)).toHaveLength(0);
  });

  it("requires every token to match", () => {
    expect(filterUsersBySearch(users, "sales disabled", roles)).toHaveLength(1);
    expect(filterUsersBySearch(users, "sales active", roles)).toHaveLength(0);
  });
});