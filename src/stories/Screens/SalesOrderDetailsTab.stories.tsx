import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { SalesOrderDetailsTab } from "@/features/sales-order/components/sales-order-details-tab";
import { SALES_ORDER_HEADER_DEFAULTS } from "@/features/sales-order/model/sales-order-header";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

const detail: SalesOrderDetail = {
  id: "so-1",
  salesOrderNumber: "so-26-27-001",
  referenceId: "ref-1",
  quotationId: "qt-1",
  quotationNumber: "QT-0001",
  customerName: "Acme Corp",
  leadName: null,
  orderDate: "2026-12-21",
  status: "confirmed",
  refName: "Acme Corp",
  customerId: "cust-1",
  leadId: null,
  confirmedAt: "2026-12-21T10:00:00Z",
  canceledAt: null,
  cancelReason: null,
  salesExecutiveId: "user-1",
  salesExecutiveName: "Priya Shah",
  backupExecutiveIds: ["user-2"],
  backupExecutiveNames: ["Asha Mehta"],
  mobileNumber: "9876543210",
  referredBy: "Walk-in",
  isPosSale: false,
  isApproveOnce: false,
  isAlwaysApprove: false,
  lines: [],
  approvals: [],
};

const meta = {
  component: SalesOrderDetailsTab,
  args: {
    mode: "readonly",
    detail,
    header: SALES_ORDER_HEADER_DEFAULTS,
    partyOptions: [],
    executiveOptions: [],
    partyName: "Acme Corp",
    salesExecutiveName: "Priya Shah",
    backupExecutiveLabel: "Asha Mehta",
  },
} satisfies Meta<typeof SalesOrderDetailsTab>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Confirmed: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /Party Name/ })
    ).toHaveValue("Acme Corp");
    await expect(
      canvas.getByRole("textbox", { name: /Mobile Number/ })
    ).toHaveValue("9876543210");
    await expect(
      canvas.getByRole("textbox", { name: "Sales Executive" })
    ).toHaveValue("Priya Shah");
    await expect(canvas.queryByLabelText(/Order date/)).toBeNull();
    const pos = canvas.getByRole("checkbox", {
      name: "Point-of-sale order (reference)",
    });
    await expect(pos).toBeDisabled();
  },
};

export const Canceled: Story = {
  args: {
    detail: {
      ...detail,
      status: "canceled",
      cancelReason: "Customer withdrew",
    },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Cancel reason" })
    ).toHaveValue("Customer withdrew");
  },
};

export const Editable: Story = {
  args: {
    mode: "editable",
    detail: null,
    header: {
      ...SALES_ORDER_HEADER_DEFAULTS,
      partyValue: "customer:cust-1",
      partyTypeLabel: "Customer",
      mobile: "9876543210",
      referredBy: "Walk-in",
      salesExecutiveId: "user-1",
    },
    onHeaderChange: fn(),
    partyOptions: [
      {
        value: "customer:cust-1",
        label: "Acme Corp",
        mobile: "9876543210",
        typeLabel: "Customer",
      },
    ],
    executiveOptions: [
      { value: "user-1", label: "Priya Shah" },
      { value: "user-2", label: "Asha Mehta" },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /Mobile Number/ })
    ).toHaveValue("9876543210");
    await expect(canvas.queryByLabelText(/Order date/)).toBeNull();
    const backup = canvas.getByText("Backup Executive");
    const pos = canvas.getByText("POS sale");
    await expect(
      backup.compareDocumentPosition(pos) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  },
};
