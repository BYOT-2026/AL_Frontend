import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clearAuthSession,
  getAuthUser,
  setAuthUser,
  subscribeAuthSession,
  type AuthUser,
} from "@/lib/auth/session";

const sampleUser: AuthUser = {
  id: "01USER",
  companyId: "01CO",
  login: "owner",
  name: "Ada Owner",
  phone: null,
  profileUrl: null,
  role: "owner",
  status: "active",
  mustChangePassword: false,
  permissions: [],
};

describe("auth session snapshot", () => {
  afterEach(() => {
    clearAuthSession();
  });

  it("notifies subscribers when the user snapshot is set or cleared", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeAuthSession(listener);

    setAuthUser(sampleUser);
    expect(getAuthUser()?.login).toBe("owner");
    expect(listener).toHaveBeenCalledTimes(1);

    clearAuthSession();
    expect(getAuthUser()).toBeNull();
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    setAuthUser(sampleUser);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
