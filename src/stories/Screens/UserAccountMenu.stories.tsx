import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { UserAccountMenu } from "@/features/dashboard/components/user-account-menu";

const meta = {
  component: UserAccountMenu,
  parameters: { layout: "centered" },
  args: {
    username: "demo",
    initials: "DM",
    onProfile: fn(),
    onSignOut: fn(),
  },
} satisfies Meta<typeof UserAccountMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const darkRailDecorator: NonNullable<Story["decorators"]> = [
  (Story) => (
    <div className="dark flex min-h-40 items-end justify-start p-8">
      <Story />
    </div>
  ),
];

export const Default: Story = {
  decorators: darkRailDecorator,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    await expect(
      await canvas.findByRole("menuitem", { name: /^profile$/i })
    ).toBeInTheDocument();
    const themeItem = canvas.getByRole("menuitem", { name: /^theme$/i });
    await expect(themeItem).toBeInTheDocument();
    await expect(
      themeItem.querySelector("[data-theme-icon='dark']")
    ).not.toBeNull();
    await expect(
      canvas.getByRole("menuitem", { name: /^sign out$/i })
    ).toBeInTheDocument();
  },
};

export const ThemeIconToggles: Story = {
  decorators: darkRailDecorator,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    const themeItem = await canvas.findByRole("menuitem", {
      name: /^theme$/i,
    });
    await expect(
      themeItem.querySelector("[data-theme-icon='dark']")
    ).not.toBeNull();
    await userEvent.click(themeItem);
    await userEvent.click(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    const themeItemAfter = await canvas.findByRole("menuitem", {
      name: /^theme$/i,
    });
    await expect(
      themeItemAfter.querySelector("[data-theme-icon='light']")
    ).not.toBeNull();
  },
};

export const UsernameTooltip: Story = {
  decorators: darkRailDecorator,
  play: async ({ canvas }) => {
    await userEvent.hover(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    await expect(await canvas.findByRole("tooltip")).toHaveTextContent("demo");
  },
};

export const LightEmptyAvatar: Story = {
  decorators: [
    (Story) => (
      <div className="flex min-h-40 items-end justify-start bg-[#ffd39a] p-8">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /account menu for demo/i })
    ).toBeInTheDocument();
  },
};

export const FullNameTooltip: Story = {
  decorators: darkRailDecorator,
  args: {
    firstName: "Dana",
    lastName: "Morgan",
    initials: "DM",
  },
  play: async ({ canvas }) => {
    await userEvent.hover(
      canvas.getByRole("button", { name: /account menu for dana morgan/i })
    );
    await expect(await canvas.findByRole("tooltip")).toHaveTextContent(
      "Dana Morgan"
    );
  },
};

export const ProfileAction: Story = {
  decorators: darkRailDecorator,
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    await userEvent.click(
      await canvas.findByRole("menuitem", { name: /^profile$/i })
    );
    await expect(args.onProfile).toHaveBeenCalled();
  },
};

export const SignOutAction: Story = {
  name: "Sign out",
  decorators: darkRailDecorator,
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

export const MobileBottomTab: Story = {
  args: {
    layout: "bottom-tab",
    showTooltip: false,
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-40 items-end justify-end p-8">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /account menu for demo/i })
    );
    await expect(
      await canvas.findByRole("heading", { name: "Account" })
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /^profile$/i }));
    await expect(args.onProfile).toHaveBeenCalled();
  },
};
