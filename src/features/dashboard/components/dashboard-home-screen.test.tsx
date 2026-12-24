import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { DashboardHomeScreen } from "@/features/dashboard/components/dashboard-home-screen";

afterEach(() => {
  cleanup();
});

describe("DashboardHomeScreen", () => {
  it("groups dashboard cards across four tabs in order", async () => {
    const user = userEvent.setup();
    render(
      <DashboardHomeScreen
        showFirstLogins
        firstLoginDate="2026-12-24"
        firstLogins={[
          {
            userId: "user-1",
            login: "priya",
            name: "Priya Shah",
            presence: {
              kind: "signed_in",
              firstLoginAt: "2026-12-24T03:45:00Z",
              geoPlace: "Hyderabad",
            },
          },
        ]}
        approvals={<p>Approval requests</p>}
        overviewMetrics={<p>Money snapshot</p>}
        currentOperations={<p>Overdue samples</p>}
        salesRepPerformance={<p>Sales rep performance</p>}
      />
    );

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Overview",
      "Operations",
      "Approvals",
      "Team",
    ]);
    expect(
      within(screen.getByRole("tabpanel", { name: "Overview" })).getByText(
        "Money snapshot"
      )
    ).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Operations" }));
    expect(
      within(screen.getByRole("tabpanel", { name: "Operations" })).getByText(
        "Overdue samples"
      )
    ).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Team" }));
    const team = within(screen.getByRole("tabpanel", { name: "Team" }));
    expect(team.getByText("Attendance")).toBeVisible();
    expect(team.getByText("Sales rep performance")).toBeVisible();
    expect(
      screen.queryByText(/Earliest sign-in and place/)
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Attendance date" })
    ).toBeInTheDocument();
    expect(screen.getByText("Priya Shah")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Approvals" }));
    expect(
      within(screen.getByRole("tabpanel", { name: "Approvals" })).getByText(
        "Approval requests"
      )
    ).toBeVisible();
  });

  it("hides the attendance card without login access", () => {
    render(
      <DashboardHomeScreen
        showFirstLogins={false}
        approvals={<p>Approval requests</p>}
      />
    );

    expect(screen.queryByText("Attendance")).toBeNull();
    expect(screen.getByRole("tab", { name: "Approvals" })).toBeInTheDocument();
  });
});
