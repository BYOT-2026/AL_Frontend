import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { Input } from "@/components/ui/input";

const meta = {
  title: "Primitives/Input",
  component: Input,
  args: { placeholder: "Search or enter value", "aria-label": "Value" },
  argTypes: {
    type: {
      control: "select",
      options: ["text", "email", "password", "search", "number"],
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Value" });
    await userEvent.type(input, "Arkah");
    await expect(input).toHaveValue("Arkah");
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Locked" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Value" })).toBeDisabled();
  },
};

export const Invalid: Story = {
  args: { "aria-invalid": true, defaultValue: "bad@" },
};

export const Password: Story = {
  args: { type: "password", placeholder: "Password", "aria-label": "Password" },
};

export const LongValue: Story = {
  args: {
    defaultValue:
      "Commercial LED track light package with spare drivers and mounting kits",
  },
  render: (args) => (
    <div className="max-w-xs">
      <Input {...args} />
    </div>
  ),
};
