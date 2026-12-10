import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ConfigurationSettingsScreen } from "@/features/configuration/components/configuration-settings-screen";
import { renderWithDashboardChrome } from "@/test/render-dashboard-chrome";

afterEach(() => {
  cleanup();
});

describe("ConfigurationSettingsScreen", () => {
  it("shows settings placeholder copy", () => {
    renderWithDashboardChrome(<ConfigurationSettingsScreen />);
    expect(screen.getByText("Settings placeholder")).toBeInTheDocument();
    expect(
      screen.getByText("Owner and system preferences will be built here.")
    ).toBeInTheDocument();
  });
});