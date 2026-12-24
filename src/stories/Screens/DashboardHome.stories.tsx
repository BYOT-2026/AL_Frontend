import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { DashboardHomeScreen } from "@/features/dashboard/components/dashboard-home-screen";
import type { FirstDailyLogin } from "@/features/dashboard/model/first-daily-login.types";

const firstLogins: FirstDailyLogin[] = [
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
  {
    userId: "user-2",
    login: "alex",
    name: "Alex Rep",
    presence: { kind: "not_signed_in" },
  },
];

const meta = {
  component: DashboardHomeScreen,
  parameters: { layout: "fullscreen" },
  args: {
    showFirstLogins: true,
    firstLoginDate: "2026-12-24",
    firstLogins,
    approvals: <p>No approval requests</p>,
    onRetryFirstLogins: fn(),
    onFirstLoginDateChange: fn(),
  },
} satisfies Meta<typeof DashboardHomeScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithCards: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Team" }));
    await expect(canvas.getByText("Attendance")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Attendance date" })
    ).toBeVisible();
    await expect(canvas.getByText("Priya Shah")).toBeVisible();
    await expect(canvas.getByRole("tab", { name: "Approvals" })).toBeVisible();
  },
};

export const Loading: Story = {
  args: {
    firstLoginsLoading: true,
    firstLogins: [],
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Team" }));
    await expect(canvas.getByText("Loading first logins…")).toBeVisible();
  },
};

export const Empty: Story = {
  args: {
    firstLogins: [],
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Team" }));
    await expect(canvas.getByText("No users to show")).toBeVisible();
  },
};

export const LoadError: Story = {
  name: "Error",
  args: {
    firstLoginsError: true,
    firstLoginsErrorMessage: "Could not reach the server.",
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Team" }));
    await expect(canvas.getByText("Could not load first logins")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(args.onRetryFirstLogins).toHaveBeenCalled();
  },
};

export const ApprovalsOnly: Story = {
  args: {
    showFirstLogins: false,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("Attendance")).toBeNull();
    await expect(canvas.getByRole("tab", { name: "Approvals" })).toBeVisible();
  },
};
