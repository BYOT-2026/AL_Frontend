import { describe, expect, it, vi, beforeEach } from "vitest";

import { parseAuthUserFromWire } from "@/features/auth/lib/auth-user-from-wire";
import type { AuthUser } from "@/features/auth/types/auth-user.types";
import * as session from "@/lib/auth/session";

const baseWire = {
  id: "01HXUSER0000000000000000001",
  company_id: "01HXCOMP0000000000000000001",
  login: "ada",
  name: "Ada Lovelace",
  phone: null,
  role: "owner",
  status: "active",
  permissions: ["user.view"],
};

describe("parseAuthUserFromWire", () => {
  beforeEach(() => {
    vi.spyOn(session, "getAuthUser").mockReturnValue(null);
  });

  it("maps profile_url when present", () => {
    const user = parseAuthUserFromWire({
      ...baseWire,
      profile_url: "/uploads/ada.png",
    });
    expect(user.profileUrl).toBe("/uploads/ada.png");
  });

  it("keeps cached profileUrl when the wire omits profile_url", () => {
    const cached: AuthUser = {
      id: baseWire.id,
      companyId: baseWire.company_id,
      login: baseWire.login,
      name: baseWire.name,
      phone: null,
      profileUrl: "/uploads/cached.png",
      role: baseWire.role,
      status: baseWire.status,
      permissions: baseWire.permissions,
    };
    vi.spyOn(session, "getAuthUser").mockReturnValue(cached);

    const user = parseAuthUserFromWire({ ...baseWire });
    expect(user.profileUrl).toBe("/uploads/cached.png");
  });

  it("uses null profileUrl when the wire explicitly sends null", () => {
    const cached: AuthUser = {
      id: baseWire.id,
      companyId: baseWire.company_id,
      login: baseWire.login,
      name: baseWire.name,
      phone: null,
      profileUrl: "/uploads/cached.png",
      role: baseWire.role,
      status: baseWire.status,
      permissions: baseWire.permissions,
    };
    vi.spyOn(session, "getAuthUser").mockReturnValue(cached);

    const user = parseAuthUserFromWire({
      ...baseWire,
      profile_url: null,
    });
    expect(user.profileUrl).toBeNull();
  });
});