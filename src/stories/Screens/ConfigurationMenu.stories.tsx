import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { ConfigurationMenu } from "@/features/dashboard/components/configuration-menu";

const meta = {
  component: ConfigurationMenu,
  parameters: { layout: "centered" },
  args: {
    onOpenChange: fn(),
    onSelectOption: fn(),
  },
  decorators: [
    (Story) => (
      <div className="dark flex min-h-40 items-center justify-start p-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConfigurationMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /^configuration$/i })
    );
    await expect(
      await canvas.findByRole("menuitem", { name: /^settings$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("menuitem", { name: /^roles$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("menuitem", { name: /^users$/i })
    ).toBeInTheDocument();
  },
};

export const SelectRoles: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /^configuration$/i })
    );
    await userEvent.click(
      await canvas.findByRole("menuitem", { name: /^roles$/i })
    );
    await expect(args.onSelectOption).toHaveBeenCalledWith("roles");
  },
};
