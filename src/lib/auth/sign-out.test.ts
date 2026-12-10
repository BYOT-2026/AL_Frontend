import type { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

const logoutMock = vi.fn();

vi.mock("@/features/auth/api/logout", () => ({
  logout: () => logoutMock(),
}));

import { signOut } from "@/lib/auth/sign-out";
import {
  clearAuthSession,
  getAuthUser,
  setAuthUser,
  type AuthUser,
} from "@/lib/auth/session";

const sampleUser: AuthUser = {
  id: "1",
  companyId: "1",
  login: "owner",
  name: "Owner",
  phone: null,
  profileUrl: null,
  role: "owner",
  status: "active",
  permissions: [],
};

describe("signOut", () => {
  beforeEach(() => {
    logoutMock.mockReset();
    clearAuthSession();
  });

  it("calls server logout and clears the local auth snapshot", async () => {
    setAuthUser(sampleUser);
    logoutMock.mockResolvedValue(undefined);

    const clear = vi.fn();
    const cancelQueries = vi.fn().mockResolvedValue(undefined);
    const queryClient = { clear, cancelQueries } as unknown as QueryClient;

    await signOut(queryClient);

    expect(cancelQueries).toHaveBeenCalledTimes(1);
    expect(logoutMock).toHaveBeenCalledTimes(1);
    expect(clear).toHaveBeenCalledTimes(1);
    expect(getAuthUser()).toBeNull();
  });

  it("clears local session when server logout fails", async () => {
    setAuthUser(sampleUser);
    logoutMock.mockRejectedValue(new Error("network"));

    await signOut();

    expect(getAuthUser()).toBeNull();
  });

  it("skips server logout when the local session and CSRF mirror are already gone", async () => {
    setAuthUser(sampleUser);
    logoutMock.mockResolvedValue(undefined);

    await signOut();
    expect(logoutMock).toHaveBeenCalledTimes(1);

    logoutMock.mockClear();
    await signOut();
    expect(logoutMock).not.toHaveBeenCalled();
    expect(getAuthUser()).toBeNull();
  });
});