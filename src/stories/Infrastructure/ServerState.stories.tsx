import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor } from "storybook/test";

import { QueryProvider } from "@/providers/query-provider";

import { CancellationDemo, ServerStateDemo } from "./server-state-demo";

const meta = {
  title: "Infrastructure/Server State",
  component: ServerStateDemo,
  decorators: [
    (Story) => (
      <QueryProvider>
        <Story />
      </QueryProvider>
    ),
  ],
} satisfies Meta<typeof ServerStateDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const QueryLoading: Story = {
  args: { mode: "slow" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/loading demo records/i)).toBeInTheDocument();
  },
};

export const QuerySuccess: Story = {
  args: { mode: "success" },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(/sample record a/i)
    ).toBeInTheDocument();
  },
};

export const EmptyResponse: Story = {
  args: { mode: "empty" },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(/no demo records/i)
    ).toBeInTheDocument();
  },
};

export const QueryError: Story = {
  args: { mode: "error" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/query failed/i)).toBeInTheDocument();
    await expect(canvas.getByText(/demo query failed/i)).toBeInTheDocument();
  },
};

export const RetryInteraction: Story = {
  args: { mode: "error" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/query failed/i)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: /retry/i }));
    await expect(await canvas.findByText(/query failed/i)).toBeInTheDocument();
  },
};

export const MutationPending: Story = {
  args: { mode: "success" },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(/sample record a/i)
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: /add record/i }));
    await expect(
      canvas.getByRole("button", { name: /saving/i })
    ).toBeDisabled();
    await waitFor(async () => {
      await expect(canvas.getByText(/sample record c/i)).toBeInTheDocument();
    });
  },
};

export const RequestCancellation: Story = {
  render: () => <CancellationDemo />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /start slow request/i })
    );
    await expect(canvas.getByText(/status: loading/i)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: /^cancel$/i }));
    await waitFor(async () => {
      await expect(canvas.getByText(/status: cancelled/i)).toBeInTheDocument();
    });
  },
};
