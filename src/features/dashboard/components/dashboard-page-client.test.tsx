import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DashboardPageClient } from "@/features/dashboard/components/dashboard-page-client";
import type { PermissionKey } from "@/lib/permissions";
import { POST_LOGIN_ROUTE } from "@/lib/routes/master-routes";

const replaceMock = vi.fn();
let grantedPermissions: readonly PermissionKey[] = [];
let bootstrapping = false;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

vi.mock("@/features/auth/providers/auth-provider", () => ({
  useAuth: () => ({
    isBootstrapping: bootstrapping,
    hasPermission: (key: PermissionKey) => grantedPermissions.includes(key),
  }),
}));

vi.mock("@/features/auth/hooks/use-authenticated-queries-enabled", () => ({
  useAuthenticatedQueriesEnabled: (enabled = true) => enabled,
}));

vi.mock("@/features/dashboard/hooks/use-first-daily-logins", () => ({
  useFirstDailyLogins: () => ({
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock("@/features/approval", () => ({
  ApprovalsPageClient: () => <div>Mock Approvals Content</div>,
}));

vi.mock("@/features/dashboard/components/dashboard-metrics", () => ({
  DashboardOverviewMetrics: () => <div>Overview Metrics</div>,
  DashboardSalesRepPerformance: () => <div>Sales Rep Performance</div>,
  DashboardCurrentOperations: () => <div>Current Operations</div>,
}));

vi.mock("@/features/dashboard/providers/dashboard-chrome-provider", () => ({
  DashboardChrome: () => null,
}));

beforeEach(() => {
  replaceMock.mockReset();
  grantedPermissions = [];
  bootstrapping = false;
});

afterEach(() => {
  cleanup();
});

describe("DashboardPageClient", () => {
  it("redirects away and renders nothing when dashboard.view is missing", async () => {
    grantedPermissions = ["login.view"];
    const { container } = render(<DashboardPageClient />);

    expect(container).toBeEmptyDOMElement();
    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith(POST_LOGIN_ROUTE);
    });
  });

  it("hides unpermitted metric sections and tabs when only dashboard.view is granted", () => {
    grantedPermissions = ["dashboard.view"];
    render(<DashboardPageClient />);

    expect(replaceMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("tab", { name: "Key metrics" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Operations" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Team" })).toBeNull();
    expect(screen.getByRole("tab", { name: "Approvals" })).toBeVisible();
    expect(screen.queryByText("Overview Metrics")).toBeNull();
    expect(screen.queryByText("Sales Rep Performance")).toBeNull();
    expect(screen.queryByText("Current Operations")).toBeNull();
    expect(screen.getByText("Mock Approvals Content")).toBeInTheDocument();
  });

  it("renders all permitted dashboard sections", () => {
    grantedPermissions = [
      "dashboard.view",
      "dashboard.money_snapshot.view",
      "dashboard.unmapped_tally.view",
      "dashboard.rep_performance.view",
    ];
    render(<DashboardPageClient />);

    expect(replaceMock).not.toHaveBeenCalled();
    expect(screen.getByRole("tab", { name: "Key metrics" })).toBeVisible();
    expect(screen.getByRole("tab", { name: "Operations" })).toBeVisible();
    expect(screen.getByRole("tab", { name: "Team" })).toBeVisible();
    expect(screen.getByText("Overview Metrics")).toBeVisible();
    expect(screen.getByText("Sales Rep Performance")).toBeInTheDocument();
    expect(screen.getByText("Current Operations")).toBeInTheDocument();
    expect(screen.getByText("Mock Approvals Content")).toBeInTheDocument();
  });
});
