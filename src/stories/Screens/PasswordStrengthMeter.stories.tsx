import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { PasswordStrengthMeter } from "@/features/profile/components/password-strength-meter";

const meta = {
  component: PasswordStrengthMeter,
  parameters: { layout: "centered" },
  args: {
    password: "",
  },
  decorators: [
    (Story) => (
      <div className="w-80 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PasswordStrengthMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("—")).toBeInTheDocument();
    await expect(
      canvas.getByRole("progressbar", { name: /password strength/i })
    ).toHaveAttribute("aria-valuenow", "0");
  },
};

export const Weak: Story = {
  args: { password: "abcdefgh" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Weak")).toBeInTheDocument();
  },
};

export const Fair: Story = {
  args: { password: "Abcdefgh" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Fair")).toBeInTheDocument();
  },
};

export const Good: Story = {
  args: { password: "Abcdefg1" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Good")).toBeInTheDocument();
  },
};

export const Strong: Story = {
  args: { password: "Abcdef1!" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Strong")).toBeInTheDocument();
    await expect(
      canvas.getByRole("progressbar", { name: /password strength/i })
    ).toHaveAttribute("aria-valuenow", "100");
  },
};
