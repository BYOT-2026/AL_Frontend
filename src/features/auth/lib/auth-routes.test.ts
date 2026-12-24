import { describe, expect, it } from "vitest";

import { isAuthPublicRoute } from "@/features/auth/lib/auth-routes";

describe("isAuthPublicRoute", () => {
  it("treats login and home as public", () => {
    expect(isAuthPublicRoute("/login")).toBe(true);
    expect(isAuthPublicRoute("/")).toBe(true);
  });

  it("treats app routes as protected", () => {
    expect(isAuthPublicRoute("/overview-dashboard")).toBe(false);
    expect(isAuthPublicRoute("/profile")).toBe(false);
  });
});
