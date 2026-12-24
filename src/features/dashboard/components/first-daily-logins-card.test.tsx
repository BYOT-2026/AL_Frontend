import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FirstDailyLoginsCard } from "@/features/dashboard/components/first-daily-logins-card";
import type { FirstDailyLogin } from "@/features/dashboard/model/first-daily-login.types";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ createAppApiClient: () => ({ get }) }));

afterEach(() => {
  get.mockReset();
  cleanup();
});

const signedIn: FirstDailyLogin = {
  userId: "user-1",
  login: "priya",
  name: "Priya Shah",
  presence: {
    kind: "signed_in",
    firstLoginAt: "2026-12-24T03:45:00Z",
    geoPlace: "Hyderabad",
  },
};

const absent: FirstDailyLogin = {
  userId: "user-2",
  login: "alex",
  name: "Alex Rep",
  presence: { kind: "not_signed_in" },
};

describe("FirstDailyLoginsCard", () => {
  it("shows loading state", () => {
    render(<FirstDailyLoginsCard isLoading />);
    expect(screen.getByText("Loading first logins…")).toBeInTheDocument();
  });

  it("shows empty state", () => {
    render(<FirstDailyLoginsCard items={[]} />);
    expect(screen.getByText("No users to show")).toBeInTheDocument();
  });

  it("shows error state with retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <FirstDailyLoginsCard
        isError
        errorMessage="Could not reach the server."
        onRetry={onRetry}
      />
    );
    expect(screen.getByText("Could not load first logins")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("shows the first sign-in time and place, and users who have not signed in", () => {
    render(
      <FirstDailyLoginsCard date="2026-12-24" items={[signedIn, absent]} />
    );
    expect(screen.getByText("Priya Shah")).toBeInTheDocument();
    expect(screen.getByText("Hyderabad", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Alex Rep")).toBeInTheDocument();
    const table = within(
      screen.getByRole("table", { name: "Attendance roster" })
    );
    expect(table.getByText("Signed in")).toBeInTheDocument();
    expect(table.getByText("Not signed in")).toBeInTheDocument();
  });

  it("shows the roster without search or sign-in filters", () => {
    render(<FirstDailyLoginsCard items={[signedIn, absent]} />);
    expect(
      screen.queryByRole("group", { name: "Filter attendance" })
    ).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  it("loads the chosen day when the date changes", async () => {
    const user = userEvent.setup();
    const onDateChange = vi.fn();
    render(
      <FirstDailyLoginsCard
        date="2026-12-24"
        items={[signedIn]}
        onDateChange={onDateChange}
      />
    );

    await user.click(screen.getByRole("button", { name: /^Attendance date/ }));
    const dialog = await screen.findByRole("dialog", {
      name: "Choose attendance date",
    });
    await user.click(
      within(dialog).getByRole("button", { name: /December 23rd, 2026/i })
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onDateChange).toHaveBeenCalledWith("2026-12-23");
  });
});

it("opens a user's recent successful logins across audit pages", async () => {
  const user = userEvent.setup();
  get
    .mockResolvedValueOnce({
      data: {
        total: 22,
        items: [
          {
            id: "refresh",
            logged_in_at: "2026-12-24T05:00:00Z",
            result: "refresh",
            geo_place: "Refresh location",
          },
        ],
      },
    })
    .mockResolvedValueOnce({
      data: {
        total: 22,
        items: Array.from({ length: 21 }, (_, index) => ({
          id: `login-${index}`,
          logged_in_at: "2026-12-24T03:45:00Z",
          result: "success",
          geo_place: `Location ${index + 1}`,
        })),
      },
    });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FirstDailyLoginsCard items={[signedIn, absent]} />
    </QueryClientProvider>
  );

  expect(get).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Priya Shah" }));
  const dialog = await screen.findByRole("dialog", {
    name: /Priya Shah.*recent logins/,
  });
  expect(await within(dialog).findAllByRole("listitem")).toHaveLength(20);
  expect(within(dialog).getByText("Location 20")).toBeInTheDocument();
  expect(within(dialog).queryByText("Location 21")).not.toBeInTheDocument();
  expect(
    within(dialog).queryByText("Refresh location")
  ).not.toBeInTheDocument();
  expect(
    get.mock.calls.map(([path, options]) => [path, options.query])
  ).toEqual([
    ["/api/v1/logins", { user_id: "user-1", limit: 100, offset: 0 }],
    ["/api/v1/logins", { user_id: "user-1", limit: 100, offset: 1 }],
  ]);
  await user.keyboard("{Escape}");
  expect(screen.getByRole("button", { name: "Priya Shah" })).toHaveFocus();
});
