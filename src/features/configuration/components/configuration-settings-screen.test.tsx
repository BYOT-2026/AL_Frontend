import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConfigurationSettingsScreen } from "@/features/configuration/components/configuration-settings-screen";
import { DashboardChromeProvider } from "@/features/dashboard/providers/dashboard-chrome-provider";

const mockUpdateSettingById = vi.fn();

vi.mock("@/features/settings/api/update-setting", () => ({
  updateSettingById: (...args: unknown[]) => mockUpdateSettingById(...args),
}));

vi.mock("@/features/settings/api/save-company-details-settings", () => ({
  saveCompanyDetailsSettings: vi.fn(),
  loadCompanyDetailSettingsByType: vi.fn(),
}));

vi.mock("@/features/settings/hooks/use-company-details-settings", () => ({
  useCompanyDetailsSettings: () => ({
    data: {
      companyName: "Arkah Enterprises",
      companyMobile: "9133688088",
      companyEmail: "",
      companyAddress: "",
    },
    isLoading: false,
    isError: false,
    error: null,
  }),
}));

vi.mock("@/features/settings/hooks/use-settings-list", () => ({
  useSettingsList: () => ({
    data: {
      items: [
        {
          id: "s1",
          type: "brand",
          value: "Arkah",
          status: "active",
          updatedAt: "2026-01-01T00:00:00Z",
        },
      ],
      total: 1,
    },
    isPending: false,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

function renderSettingsScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <DashboardChromeProvider>
        <ConfigurationSettingsScreen />
      </DashboardChromeProvider>
    </QueryClientProvider>
  );
}

describe("ConfigurationSettingsScreen", () => {
  afterEach(() => {
    cleanup();
    mockUpdateSettingById.mockReset();
  });

  it("shows type nav, add form, and pill actions", async () => {
    const user = userEvent.setup();
    renderSettingsScreen();
    expect(
      screen.getByRole("tab", { name: "Company settings" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Page settings" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Company details" })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Page settings" }));
    expect(
      screen.getByRole("navigation", { name: "Setting types" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Brand (1 values)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "GST rate" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Units" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sale expense category" })
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /value/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
    expect(screen.getByLabelText("Active values")).toBeInTheDocument();
    expect(screen.getByLabelText("Disabled values")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Edit Arkah" })
    ).toBeInTheDocument();
  });

  it("opens edit dialog and PATCHes value on save", async () => {
    const user = userEvent.setup();
    mockUpdateSettingById.mockResolvedValue({
      id: "s1",
      type: "brand",
      value: "Arkah Lighting",
      status: "active",
      updatedAt: "2026-01-02T00:00:00Z",
    });

    renderSettingsScreen();
    await user.click(screen.getByRole("tab", { name: "Page settings" }));
    const activeBucket = screen.getByLabelText("Active values");
    await user.click(
      within(activeBucket).getByRole("button", { name: "Edit Arkah" })
    );
    const dialog = screen.getByRole("dialog", { name: "Edit value" });
    expect(dialog).toBeInTheDocument();

    const editField = within(dialog).getByRole("textbox", { name: /value/i });
    await user.clear(editField);
    await user.type(editField, "Arkah Lighting");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    expect(mockUpdateSettingById).toHaveBeenCalledWith("s1", {
      type: "brand",
      value: "Arkah Lighting",
    });
  });
});
