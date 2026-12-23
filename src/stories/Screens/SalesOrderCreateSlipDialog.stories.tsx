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
    await expect(
      canvas.getByRole("heading", { name: "New SMP" })
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Confirm Sample Slip" })
    ).toBeDisabled();
  },
};

export const CreateRegular: Story = {
  args: { mode: "regular" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "New REG" })
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Review Billing" })
    ).toBeDisabled();
  },
};

export const ExpressBillIssuedService: Story = {
  args: {
    mode: "express",
    selectedLineIds: undefined,
    inventory: [
      ...inventory,
      {
        itemId: "nut-1",
        facilities: [
          { facilityId: "warehouse", facilityName: "Warehouse", onHand: "10" },
          { facilityId: "store", facilityName: "Store", onHand: "8" },
        ],
      },
    ],
    cartLines: [
      {
        id: "line-1",
        pending_qty: "4",
        remaining_service_amount: "0.00",
        available_facilities: [
          { facility_id: "warehouse", facility_name: "Warehouse", qty: "4" },
          { facility_id: "store", facility_name: "Store", qty: "2" },
        ],
        issued_facilities: [],
      },
      {
        id: "service-1",
        pending_qty: "0",
        remaining_service_amount: "5000.00",
        available_facilities: [],
        issued_facilities: [],
      },
    ] as never,
    issuedSlips: [
      {
        id: "slip-1",
        sales_order_id: "so-1",
        reference_id: "reference-1",
        slip_number: "dc-1",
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
            sales_order_line_id: "service-1",
            item_id: "svc-1",
            item_name: "ITC",
            uom: "NOS",
            line_kind: "service",
            qty: "1.000",
            returned_qty: "0.000",
            billed_qty: "0.000",
            service_billed: false,
            no_accessories_used: false,
            allocations: [],
            accessories: [
              {
                facility_id: "store",
                facility_name: "Store",
                qty: "5.000",
                item_id: "nut-1",
                item_name: "Nut",
                uom: "NOS",
                returned_qty: "0.000",
              },
            ],
          },
        ],
      },
    ],
    order: {
      ...order,
      lines: [
        ...order.lines,
        {
          id: "service-1",
          lineNo: 2,
          itemId: "svc-1",
          itemName: "ITC",
          skuCode: "ITC",
          orderedQty: "1",
          issuedQty: "1",
          unitPrice: "5000",
          lineTotal: "5000",
          supplyTypeSnapshot: "services",
          taxRate: "18",
          uom: "NOS",
        },
      ],
    },
    items: [
      {
        id: "nut-1",
        skuCode: "NUT",
        skuName: "Nut",
        itemType: "accessory",
        isStockItem: true,
        status: "active",
        uom: "NOS",
      } as never,
    ],
  },
};

export const CombineBillingIssuedService: Story = {
  args: {
    ...ExpressBillIssuedService.args,
    mode: "combine",
    slipIds: ["slip-1"],
    selectedLineIds: ["service-1"],
  },
};
