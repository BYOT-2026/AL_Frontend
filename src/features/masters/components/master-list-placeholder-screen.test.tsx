import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const permissionState = vi.hoisted(() => ({
  canView: true,
  canEdit: false,
  isBootstrapping: false,
}));

vi.mock("@/features/auth/hooks/use-require-permission", () => ({
  useRequirePermission: () => permissionState.canView,
}));

vi.mock("@/features/auth/providers/auth-provider", () => ({
  useAuth: () => ({
    user: null,
    isBootstrapping: permissionState.isBootstrapping,
    hasPermission: (key: string) =>
      key === "master.edit" ? permissionState.canEdit : permissionState.canView,
    reloadUser: vi.fn(),
  }),
}));

import {
  MasterListPlaceholderScreen,
} from "@/features/masters/components/master-list-placeholder-screen";
import { useDashboardChromeState } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { renderWithDashboardChrome } from "@/test/render-dashboard-chrome";

function ChromeProbe() {
  const chrome = useDashboardChromeState();
  return (
    <div data-testid="chrome-probe">
      {chrome.actions ? "has-actions" : "no-actions"}
    </div>
  );
}

afterEach(() => {
  cleanup();
  permissionState.canView = true;
  permissionState.canEdit = false;
});

describe("MasterListPlaceholderScreen", () => {
  it("renders nothing without master.view", () => {
    permissionState.canView = false;
    renderWithDashboardChrome(
      <MasterListPlaceholderScreen title="Items" createButtonLabel="+ New Item" />
    );
    expect(
      screen.queryByText("Master screen placeholder")
    ).not.toBeInTheDocument();
  });

  it("shows placeholder empty state", () => {
    renderWithDashboardChrome(
      <MasterListPlaceholderScreen title="Items" createButtonLabel="+ New Item" />
    );
    expect(screen.getByText("Master screen placeholder")).toBeInTheDocument();
  });

  it("omits header create action without master.edit", () => {
    renderWithDashboardChrome(
      <>
        <ChromeProbe />
        <MasterListPlaceholderScreen
          title="Items"
          createButtonLabel="+ New Item"
        />
      </>
    );
    expect(screen.getByTestId("chrome-probe")).toHaveTextContent("no-actions");
  });

  it("registers header create action with master.edit", () => {
    permissionState.canEdit = true;
    renderWithDashboardChrome(
      <>
        <ChromeProbe />
        <MasterListPlaceholderScreen
          title="Items"
          createButtonLabel="+ New Item"
        />
      </>
    );
    expect(screen.getByTestId("chrome-probe")).toHaveTextContent("has-actions");
  });
});