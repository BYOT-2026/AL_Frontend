import { describe, expect, it } from "vitest";

import {
  joinPersonName,
  splitPersonName,
  userProfileDtoSchema,
  userProfileUpdateRequestSchema,
} from "@/features/users/types/user-profile.types";

describe("splitPersonName", () => {
  it("splits first token and remainder", () => {
    expect(splitPersonName("Priya Nair")).toEqual({
      firstName: "Priya",
      lastName: "Nair",
    });
  });

  it("keeps a single token as first name", () => {
    expect(splitPersonName("Owner")).toEqual({
      firstName: "Owner",
      lastName: "",
    });
  });

  it("joins multi-word remainder into last name", () => {
    expect(splitPersonName("Mary Ann Smith")).toEqual({
      firstName: "Mary",
      lastName: "Ann Smith",
    });
  });
});

describe("joinPersonName", () => {
  it("joins first and last", () => {
    expect(joinPersonName("Priya", "Nair")).toBe("Priya Nair");
  });

  it("omits empty last name", () => {
    expect(joinPersonName("Owner", "")).toBe("Owner");
  });
});

describe("userProfileDtoSchema", () => {
  it("accepts the contracted GET user payload", () => {
    const parsed = userProfileDtoSchema.parse({
      id: "01a25a24-219c-7c2e-970f-c4a92d189ed9",
      company_id: "01a25a24-219a-7d46-8e56-2ce3d64b773d",
      login: "priya",
      name: "Priya Nair",
      phone: "9845012345",
      profile_url: null,
      role: "sales_rep",
      status: "active",
      must_change_password: false,
      created_at: "2026-03-09T10:00:00Z",
      updated_at: "2026-03-09T10:00:00Z",
    });
    expect(parsed.login).toBe("priya");
    expect(parsed.must_change_password).toBe(false);
  });
});

describe("userProfileUpdateRequestSchema", () => {
  it("accepts a self-service name/phone patch", () => {
    expect(
      userProfileUpdateRequestSchema.parse({
        name: "Priya Nair",
        phone: "9845012345",
      })
    ).toEqual({ name: "Priya Nair", phone: "9845012345" });
  });

  it("allows null phone", () => {
    expect(
      userProfileUpdateRequestSchema.parse({ name: "Owner", phone: null })
    ).toEqual({ name: "Owner", phone: null });
  });

  it("accepts profile image payload on patch", () => {
    expect(
      userProfileUpdateRequestSchema.parse({
        profile: "data:image/png;base64,abc",
      })
    ).toEqual({ profile: "data:image/png;base64,abc" });
  });
});
