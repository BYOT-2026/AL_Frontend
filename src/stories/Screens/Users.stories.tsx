import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { Button } from "@/components/ui/button";
import { UsersScreen } from "@/features/users/components/users-screen";

const onNewUser = fn();

const meta = {
  title: "Screens/Users",
  component: UsersScreen,
  parameters: { layout: "fullscreen" },
  args: {
    users: [],
  },
  decorators: [
    (Story) => (
      <div className="dark bg-background text-foreground min-h-dvh">
        <AppHeader
          brand={<AppWordmark className="leading-none" />}
          title="Users"
          actions={
            <Button
              type="button"
              size="sm"
              variant="saveSubmit"
              onClick={onNewUser}
            >
              + New User
            </Button>
          }
          className="pt-4 sm:pt-5"
        />
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UsersScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("columnheader", { name: /^username$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("columnheader", { name: /^first name$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("columnheader", { name: /^last name$/i })
    ).toBeInTheDocument();
    await expect(canvas.getByText(/no users to display/i)).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /\+ new user/i })
    ).toBeInTheDocument();
  },
};

export const Loading: Story = {
  args: {
    isLoading: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeInTheDocument();
    await expect(
      canvas.getByRole("status").querySelectorAll('[data-slot="skeleton"]')
        .length
    ).toBeGreaterThan(0);
  },
};

export const NewUserAction: Story = {
  play: async ({ canvas }) => {
    onNewUser.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: /\+ new user/i }));
    await expect(onNewUser).toHaveBeenCalled();
  },
};
