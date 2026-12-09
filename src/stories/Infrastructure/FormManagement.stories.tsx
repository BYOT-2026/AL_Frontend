import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { FormManagementDemo } from "./form-management-demo";

const meta = {
  title: "Infrastructure/Form Management",
  component: FormManagementDemo,
  args: {
    onSubmitted: fn(),
    submitDelayMs: 100,
  },
} satisfies Meta<typeof FormManagementDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

async function fillRequiredFields(
  canvas: {
    getByLabelText: (text: string | RegExp) => HTMLElement;
    getByRole: (
      role: string,
      options?: { name?: string | RegExp }
    ) => HTMLElement;
  },
  overrides?: { email?: string; password?: string }
) {
  await userEvent.clear(canvas.getByRole("textbox", { name: /full name/i }));
  await userEvent.type(
    canvas.getByRole("textbox", { name: /full name/i }),
    "Ada Lovelace"
  );
  await userEvent.clear(canvas.getByRole("textbox", { name: /^email/i }));
  await userEvent.type(
    canvas.getByRole("textbox", { name: /^email/i }),
    overrides?.email ?? "ada@example.com"
  );
  await userEvent.click(canvas.getByRole("combobox", { name: /role/i }));
  await userEvent.click(canvas.getByRole("option", { name: /editor/i }));
  await userEvent.clear(canvas.getByLabelText(/^password/i));
  await userEvent.type(
    canvas.getByLabelText(/^password/i),
    overrides?.password ?? "password1"
  );
  await userEvent.clear(canvas.getByLabelText(/confirm password/i));
  await userEvent.type(
    canvas.getByLabelText(/confirm password/i),
    overrides?.password ?? "password1"
  );
}

export const BasicIntegration: Story = {
  play: async ({ canvas, args }) => {
    await fillRequiredFields(canvas);
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(
      await canvas.findByText(/saved profile for ada lovelace/i)
    ).toBeInTheDocument();
    await expect(args.onSubmitted).toHaveBeenCalled();
  },
};

export const RequiredFieldValidation: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(
      await canvas.findByText(/full name is required/i)
    ).toBeInTheDocument();
  },
};

export const CrossFieldValidation: Story = {
  play: async ({ canvas }) => {
    await fillRequiredFields(canvas, { password: "password1" });
    await userEvent.clear(canvas.getByLabelText(/confirm password/i));
    await userEvent.type(
      canvas.getByLabelText(/confirm password/i),
      "different"
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(
      await canvas.findByText(/passwords must match/i)
    ).toBeInTheDocument();
  },
};

export const SubmissionPending: Story = {
  args: { submitDelayMs: 1500 },
  play: async ({ canvas }) => {
    await fillRequiredFields(canvas);
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(
      canvas.getByRole("button", { name: /saving/i })
    ).toBeDisabled();
  },
};

export const ServerFieldErrors: Story = {
  args: {
    serverFieldErrors: { email: "Email is already registered" },
  },
  play: async ({ canvas }) => {
    await fillRequiredFields(canvas);
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(
      await canvas.findByText(/email is already registered/i)
    ).toBeInTheDocument();
  },
};

export const FormLevelError: Story = {
  args: {
    serverFormError: "Server rejected the request.",
  },
  play: async ({ canvas }) => {
    await fillRequiredFields(canvas);
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /server rejected the request/i
    );
  },
};

export const FormReset: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole("textbox", { name: /full name/i }),
      "Temp"
    );
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
    await expect(
      canvas.getByRole("textbox", { name: /full name/i })
    ).toHaveValue("");
  },
};

export const ControlledComponents: Story = {
  play: async ({ canvas }) => {
    await fillRequiredFields(canvas);
    await userEvent.click(
      canvas.getByRole("checkbox", { name: /newsletter/i })
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(
      await canvas.findByText(/saved profile for ada lovelace/i)
    ).toBeInTheDocument();
  },
};

export const DisabledSubmission: Story = {
  args: { submitDelayMs: 2000 },
  play: async ({ canvas }) => {
    await fillRequiredFields(canvas);
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    await expect(
      canvas.getByRole("button", { name: /saving/i })
    ).toBeDisabled();
    await expect(canvas.getByRole("button", { name: /reset/i })).toBeDisabled();
  },
};

export const AccessibleValidationFeedback: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /save profile/i })
    );
    const message = await canvas.findByText(/full name is required/i);
    await expect(message).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: /full name/i })
    ).toHaveAttribute("aria-invalid", "true");
  },
};
