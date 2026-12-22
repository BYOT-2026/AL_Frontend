import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { SalesOrderSlipViewDialog } from "@/features/sales-order/components/sales-order-slip-view-dialog";
import type { SlipDetail } from "@/features/sales-order/model/sales-fulfillment";

const slip: SlipDetail = {
  id: "slip-1",
  sales_order_id: "so-1",
  reference_id: "ref-1",
  slip_number: "dc-001",
  kind: "dc",
  status: "issued",
  issue_date: "2026-12-22",
  expected_return_date: null,
  services_billed: false,
  created_at: "2026-12-22T00:00:00Z",
  remarks: null,
  follow_up_activity_id: null,
  lines: [
    {
      id: "slip-line-1",
      sales_order_line_id: "line-1",
      item_id: "item-1",
      item_name: "Pendant",
      uom: "PCS",
      line_kind: "goods",
      qty: "2.000",
      returned_qty: "0.000",
      billed_qty: "0.000",
      service_billed: false,
      no_accessories_used: false,
      allocations: [
        { facility_id: "store-1", facility_name: "Store 1", qty: "2.000" },
      ],
      accessories: [],
    },
  ],
};

const meta = {
  component: SalesOrderSlipViewDialog,
  args: {
    slip,
    facilities: [
      { id: "wh-1", name: "Warehouse 1", kind: "warehouse" },
      { id: "store-1", name: "Store 1", kind: "store" },
    ],
    canReviewBilling: true,
    onReviewBilling: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof SalesOrderSlipViewDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const IssuedDc: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("dialog")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "DC-001" })).toBeVisible();
    await expect(canvas.getByText("Warehouse 1")).toBeVisible();
    await expect(
      canvas.getByRole("row", { name: /Pendant/ })
    ).toHaveTextContent("2");
    await expect(canvas.queryByText("2.000")).not.toBeInTheDocument();
  },
};
