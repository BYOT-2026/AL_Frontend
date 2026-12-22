import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { SalesOrdersScreen } from "@/features/sales-order/components/sales-orders-screen";

const sampleOrder = {
  id: "so-1",
  salesOrderNumber: "SO-0001",
  orderDate: "2026-12-21",
  status: "draft",
  refName: "211224AC001",
  customerId: "cust-1",
  customerName: "Acme Corp",
  leadName: null,
  quotationId: "qt-1",
  quotationNumber: "QT-0001",
  mobileNumber: "9876543210",
  salesExecutiveId: "user-1",
  salesExecutiveName: "Alex Rep",
  backupExecutiveIds: ["user-2"],
  backupExecutiveNames: ["Sam Manager"],
};

const meta = {
  component: SalesOrdersScreen,
  args: {
    items: [sampleOrder],
    total: 1,
    onRetry: fn(),
    onSearchQueryChange: fn(),
  },
} satisfies Meta<typeof SalesOrdersScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithOrders: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("1 order")).toBeVisible();
    await expect(canvas.getByText("SO-0001")).toBeVisible();
    await expect(canvas.getByText("Acme Corp")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "New sales order" })).toBeNull();
  },
};

export const Empty: Story = {
  args: {
    items: [],
    total: 0,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("0 orders")).toBeVisible();
    await expect(canvas.getByText("No sales orders yet.")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "New sales order" })).toBeNull();
  },
};

export const Loading: Story = {
  args: {
    items: [],
    total: 0,
    isLoading: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Loading…")).toBeVisible();
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    items: [],
    total: 0,
    isError: true,
    errorMessage: "Could not load sales orders",
  },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText("Could not load sales orders")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(args.onRetry).toHaveBeenCalled();
  },
};
