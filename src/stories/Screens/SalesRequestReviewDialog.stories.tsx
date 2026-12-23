import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { SalesRequestReviewDialog } from "@/features/sales-order/components/sales-request-review-dialog";

const meta = {
  component: SalesRequestReviewDialog,
} satisfies Meta<typeof SalesRequestReviewDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SalesReturn: Story = {
  args: {
    open: true,
    onOpenChange: fn(),
    title: "Review sales return",
    summary: "This sales return will wait for approval.",
    details: [{ label: "Date", value: "2026-12-22" }],
    lines: [
      { item: "Panel Light", facility: "Store 1", quantity: "2" },
      { item: "Panel Light", facility: "Warehouse 1", quantity: "3" },
    ],
    onConfirm: fn(),
  },
};

export const Refund: Story = {
  args: {
    open: true,
    onOpenChange: fn(),
    title: "Review refund",
    summary: "This refund will wait for approval.",
    details: [
      { label: "Amount", value: "₹80.00" },
      { label: "Date", value: "2026-12-22" },
      { label: "Reference", value: "UTR-1" },
    ],
    onConfirm: fn(),
  },
};

export const Busy: Story = {
  args: {
    ...SalesReturn.args,
    busy: true,
    onConfirm: fn(),
    onOpenChange: fn(),
  },
};
