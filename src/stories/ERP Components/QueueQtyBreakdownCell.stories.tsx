import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { QueueQtyBreakdownCell } from "@/components/erp/queue-qty-breakdown-cell";

const meta = {
  title: "ERP Components/QueueQtyBreakdownCell",
  component: QueueQtyBreakdownCell,
  args: {
    requiredQty: 20,
    orderQty: 20,
    allocatedQty: 8,
    reservedQty: 4,
    pendingQty: 8,
  },
} satisfies Meta<typeof QueueQtyBreakdownCell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Pending quantity/i })
    );
    await expect(
      await canvas.findByRole("dialog", { name: "Quantity Breakdown" })
    ).toBeInTheDocument();
  },
};

export const FullyAllocated: Story = {
  args: {
    requiredQty: 12,
    orderQty: 12,
    allocatedQty: 12,
    reservedQty: 0,
    pendingQty: 0,
  },
};

export const HighPending: Story = {
  args: {
    requiredQty: 100,
    orderQty: 100,
    allocatedQty: 10,
    reservedQty: 5,
    pendingQty: 85,
  },
};
