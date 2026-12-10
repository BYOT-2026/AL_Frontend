import { render, type RenderOptions } from "@testing-library/react";
import * as React from "react";

import { DashboardChromeProvider } from "@/features/dashboard/providers/dashboard-chrome-provider";

export function renderWithDashboardChrome(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, "wrapper">
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <DashboardChromeProvider>{children}</DashboardChromeProvider>
    ),
    ...options,
  });
}