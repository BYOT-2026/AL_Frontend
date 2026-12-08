import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { ListSearchInput } from "@/components/ui/list-search-input";

const meta = {
  title: "Composites/ListSearchInput",
  component: ListSearchInput,
  args: {
    placeholder: "Search list…",
    "aria-label": "Search list",
  },
} satisfies Meta<typeof ListSearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("searchbox", { name: "Search list" });
    await userEvent.type(input, "panel");
    await expect(input).toHaveValue("panel");
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("searchbox", { name: "Search list" })
    ).toBeDisabled();
  },
};

export const LongQuery: Story = {
  args: {
    defaultValue:
      "warm white emergency LED panel with drivers for lobby retrofit",
  },
};

export const Narrow: Story = {
  render: (args) => (
    <div className="w-48">
      <ListSearchInput {...args} className="max-w-none" />
    </div>
  ),
};
