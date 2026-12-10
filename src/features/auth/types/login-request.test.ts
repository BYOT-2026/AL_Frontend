import { describe, expect, it } from "vitest";

import { toLoginRequestBody } from "@/features/auth/types/auth-user.types";

describe("toLoginRequestBody", () => {
  it("merges geo audit fields on login", () => {
    expect(
      toLoginRequestBody(
        { username: "owner", password: "secret" },
        {
          geo_lat: "12.9716",
          geo_lng: "77.5946",
          geo_accuracy_m: "42",
          geo_place: "Bengaluru, Karnataka, India",
          geo_source: "browser",
        }
      )
    ).toEqual({
      login: "owner",
      password: "secret",
      geo_lat: "12.9716",
      geo_lng: "77.5946",
      geo_accuracy_m: "42",
      geo_place: "Bengaluru, Karnataka, India",
      geo_source: "browser",
    });
  });

  it("accepts ip geo_source", () => {
    expect(
      toLoginRequestBody(
        { username: "owner", password: "secret" },
        {
          geo_lat: "12.9716",
          geo_lng: "77.5946",
          geo_place: "Bengaluru, Karnataka, India",
          geo_source: "ip",
        }
      )
    ).toMatchObject({ geo_source: "ip", geo_place: "Bengaluru, Karnataka, India" });
  });

  it("sends denied geo_source without coordinates", () => {
    expect(
      toLoginRequestBody(
        { username: "owner", password: "secret" },
        { geo_source: "denied" }
      )
    ).toEqual({
      login: "owner",
      password: "secret",
      geo_source: "denied",
    });
  });
});