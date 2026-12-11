import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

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
});

describe("MasterListPlaceholderScreen", () => {
  it("shows placeholder empty state", () => {
    renderWithDashboardChrome(
      <MasterListPlaceholderScreen title="Items" createButtonLabel="+ New Item" />
    );
    expect(screen.getByText("Master screen placeholder")).toBeInTheDocument();
  });

  it("omits header create action unless showCreateAction", () => {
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

  it("registers header create action when showCreateAction", () => {
    renderWithDashboardChrome(
      <>
        <ChromeProbe />
        <MasterListPlaceholderScreen
          title="Items"
          createButtonLabel="+ New Item"
          showCreateAction
        />
      </>
    );
    expect(screen.getByTestId("chrome-probe")).toHaveTextContent("has-actions");
  });
});