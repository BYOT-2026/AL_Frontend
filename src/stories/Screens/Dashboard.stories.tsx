import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { DashboardScreen } from "@/features/dashboard/components/dashboard-screen";

const meta = {
  title: "Screens/Dashboard",
  component: DashboardScreen,
  parameters: { layout: "fullscreen" },
  args: {
    onNavSelect: fn(),
    onProfile: fn(),
    onSignOut: fn(),
    onConfigurationSelect: fn(),
  },
  decorators: [
    (Story) => (
      <div className="dark min-h-dvh">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DashboardScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("navigation", { name: /quick actions/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("navigation", { name: /main navigation/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /^crm$/i })
    ).toHaveAttribute("aria-current", "page");
    await expect(
      canvas.getByRole("button", { name: /account menu for demo/i })
    ).toBeInTheDocument();
  },
};

export const SelectNav: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^selling$/i }));
    await expect(args.onNavSelect).toHaveBeenCalledWith("selling");
  },
};

export const AccountMenu: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    await expect(
      await canvas.findByRole("menuitem", { name: /^profile$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("menuitem", { name: /^theme$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("menuitem", { name: /^sign out$/i })
    ).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("menuitem", { name: /^profile$/i }));
    await expect(args.onProfile).toHaveBeenCalled();
  },
};

export const SignOut: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    await userEvent.click(
      await canvas.findByRole("menuitem", { name: /^sign out$/i })
    );
    await expect(args.onSignOut).toHaveBeenCalled();
  },
};

export const ConfigurationMenu: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /^configuration$/i })
    );
    await expect(args.onNavSelect).toHaveBeenCalledWith("configuration");
    await expect(
      await canvas.findByRole("menuitem", { name: /^settings$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("menuitem", { name: /^roles$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("menuitem", { name: /^users$/i })
    ).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("menuitem", { name: /^roles$/i })
    );
    await expect(args.onConfigurationSelect).toHaveBeenCalledWith("roles");
  },
};
