import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { LoginScreen } from "@/features/auth/components/login-screen";

const meta = {
  title: "Screens/Login",
  component: LoginScreen,
  parameters: { layout: "fullscreen" },
  args: {
    onSubmitCredentials: fn(),
  },
  decorators: [
    (Story) => (
      <div className="dark min-h-dvh">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoginScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/let there be light/i)).toBeInTheDocument();
    await expect(
      canvas.getByRole("heading", { name: /a brighter way to work/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("heading", { name: /^sign in$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByPlaceholderText(/enter your username/i)
    ).toBeInTheDocument();
  },
};

export const Validation: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^sign in$/i }));
    await expect(
      await canvas.findByText(/username is required/i)
    ).toBeInTheDocument();
  },
};

export const FillAndSubmit: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.type(
      canvas.getByPlaceholderText(/enter your username/i),
      "ada"
    );
    await userEvent.type(
      canvas.getByPlaceholderText(/enter your password/i),
      "secret123"
    );
    await userEvent.click(canvas.getByRole("button", { name: /^sign in$/i }));
    await expect(args.onSubmitCredentials).toHaveBeenCalled();
  },
};
