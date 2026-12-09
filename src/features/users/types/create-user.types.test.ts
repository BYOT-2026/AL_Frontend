import { describe, expect, it } from "vitest";

import {
  createUserRequestSchema,
  toCreateUserRequest,
} from "@/features/users/types/create-user.types";

describe("createUserRequestSchema", () => {
  it("accepts the contracted create-user body", () => {
    expect(
      createUserRequestSchema.parse({
        login: "priya",
        name: "Priya Nair",
        phone: "9845012345",
        role: "sales_rep",
        password: "Temp-password-99",
      })
    ).toEqual({
      login: "priya",
      name: "Priya Nair",
      phone: "9845012345",
      role: "sales_rep",
      password: "Temp-password-99",
    });
  });
});

describe("toCreateUserRequest", () => {
  it("maps the New User form to the API body", () => {
    expect(
      toCreateUserRequest({
        username: "priya",
        password: "Temp-password-99",
        firstName: "Priya",
        lastName: "Nair",
        mobile: "9845012345",
        role: "sales_rep",
      })
    ).toEqual({
      login: "priya",
      name: "Priya Nair",
      phone: "9845012345",
      role: "sales_rep",
      password: "Temp-password-99",
    });
  });

  it("sends null phone when mobile is empty", () => {
    expect(
      toCreateUserRequest({
        username: "owner2",
        password: "Temp-password-99",
        firstName: "Ada",
        lastName: "",
        mobile: "",
        role: "owner",
      }).phone
    ).toBeNull();
  });
});