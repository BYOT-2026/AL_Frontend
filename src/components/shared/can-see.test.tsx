import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PermissionKey } from "@/lib/permissions";

const authState = vi.hoisted(() => ({
  permissions: [] as PermissionKey[],
  isBootstrapping: false,
}));

vi.mock("@/features/auth/providers/auth-provider", () => ({
  useAuth: () => ({
    user: null,
    isBootstrapping: authState.isBootstrapping,
    hasPermission: (key: PermissionKey) => authState.permissions.includes(key),
    reloadUser: vi.fn(),
  }),
}));

import { CanSee } from "@/components/shared/can-see";

afterEach(() => {
  cleanup();
  authState.permissions = [];
  authState.isBootstrapping = false;
});

describe("CanSee", () => {
  it("hides children without the permission key", () => {
    render(
      <CanSee permission="users.manage">
        <span>Secret</span>
      </CanSee>
    );
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });

  it("shows children when the user has the key", () => {
    authState.permissions = ["users.manage"];
    render(
      <CanSee permission="users.manage">
        <span>Secret</span>
      </CanSee>
    );
    expect(screen.getByText("Secret")).toBeInTheDocument();
  });

  it("renders nothing while bootstrapping", () => {
    authState.isBootstrapping = true;
    authState.permissions = ["users.manage"];
    render(
      <CanSee permission="users.manage">
        <span>Secret</span>
      </CanSee>
    );
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });
});