import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { SalesOrderDetailHeaderActions } from "@/features/sales-order/components/sales-order-detail-header-actions";

const onConfirm = fn();
const onCancel = fn();
const onRequestEditAccess = fn();

const meta = {
  component: SalesOrderDetailHeaderActions,
  args: {
    status: "confirmed",
    showRequestEditAccess: true,
    onConfirm,
    onBack: fn(),
    onCancel,
    onRequestEditAccess,
  },
} satisfies Meta<typeof SalesOrderDetailHeaderActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Confirmed: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Actions" })
    ).toBeInTheDocument();
  },
};

export const Draft: Story = {
  args: {
    status: "draft",
    showRequestEditAccess: false,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Confirm" })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: "Actions" })
    ).toBeInTheDocument();
  },
};

export const Canceled: Story = {
  args: {
    status: "canceled",
    showRequestEditAccess: false,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: "Cancel order" })
    ).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Actions" })).toBeNull();
  },
};
