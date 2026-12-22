import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { SalesOrderFulfillmentDialog } from "@/features/sales-order/components/sales-order-fulfillment-dialog";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

const order: SalesOrderDetail = {
  id: "so-1",
  salesOrderNumber: "so-001",
  referenceId: "reference-1",
  quotationId: null,
  quotationNumber: null,
  orderDate: "2026-12-22",
  status: "confirmed",
  refName: "Customer",
  customerId: "customer-1",
  customerName: "Customer",
  leadId: null,
  leadName: null,
  salesExecutiveId: "user-1",
  salesExecutiveName: "Executive",
  backupExecutiveIds: [],
  backupExecutiveNames: [],
  confirmedAt: null,
  canceledAt: null,
  cancelReason: null,
  mobileNumber: null,
  referredBy: null,
  isPosSale: false,
  isApproveOnce: false,
  isAlwaysApprove: false,
  approvals: [],
  lines: [
    {
      id: "line-1",
      lineNo: 1,
      itemId: "item-1",
      itemName: "Pendant",
      skuCode: "P1",
      orderedQty: "4",
      issuedQty: "0",
      unitPrice: "500",
      lineTotal: "2000",
      supplyTypeSnapshot: "goods",
      taxRate: "18",
      uom: "PCS",
    },
  ],
};

const inventory = [
  {
    itemId: "item-1",
    facilities: [
      { facilityId: "warehouse", facilityName: "Warehouse", onHand: "4" },
      { facilityId: "store", facilityName: "Store", onHand: "2" },
    ],
  },
];

const meta = {
  component: SalesOrderFulfillmentDialog,
  args: {
    order,
    inventory,
    items: [],
    slipIds: [],
    selectedLineIds: ["line-1"],
    onClose: fn(),
    onSaved: fn(async () => undefined),
  },
} satisfies Meta<typeof SalesOrderFulfillmentDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CreateDc: Story = {
  args: { mode: "dc" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "New DC" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Confirm & Issue DC" })
    ).toBeDisabled();
  },
};

export const CreateSample: Story = {
  args: { mode: "sample" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "New SMP" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Confirm Sample Slip" })
    ).toBeDisabled();
  },
};

export const CreateRegular: Story = {
  args: { mode: "regular" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "New REG" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Review Billing" })
    ).toBeDisabled();
  },
};
