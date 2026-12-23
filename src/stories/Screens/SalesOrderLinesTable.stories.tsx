import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { SalesOrderLinesTable } from "@/features/sales-order/components/sales-order-lines-table";

const meta = {
  component: SalesOrderLinesTable,
  args: {
    readOnly: true,
    lines: [
      {
        id: "line-1",
        lineNo: 1,
        itemId: "item-1",
        uom: "Nos",
        orderedQty: "2.000",
        issuedQty: "0.000",
        unitPrice: "90.00",
        lineTotal: "180.00",
        taxRate: null,
        supplyTypeSnapshot: "goods",
        itemName: "LED Panel 18W",
        skuCode: "ARK-18W",
      },
    ],
  },
} satisfies Meta<typeof SalesOrderLinesTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithLines: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("LED Panel 18W")).toBeVisible();
    await expect(canvas.getByText("2")).toBeVisible();
  },
};

export const Empty: Story = {
  args: {
    lines: [],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No lines on this order.")).toBeVisible();
  },
};

export const EditableServicePrice: Story = {
  args: {
    readOnly: false,
    lines: [
      {
        id: "line-1",
        lineNo: 1,
        itemId: "item-1",
        uom: "Nos",
        orderedQty: "150",
        issuedQty: "0",
        unitPrice: "1000.00",
        lineTotal: "150000.00",
        taxRate: null,
        supplyTypeSnapshot: "goods",
        itemName: "Panel Light",
        skuCode: "qeqwrqwrrqwr",
      },
      {
        id: "line-2",
        lineNo: 2,
        itemId: "item-2",
        uom: "Nos",
        orderedQty: "1",
        issuedQty: "0",
        unitPrice: "200000.00",
        lineTotal: "200000.00",
        taxRate: null,
        supplyTypeSnapshot: "services",
        itemName: "ITC",
        skuCode: null,
      },
    ],
    drafts: {
      "line-1": { orderedQty: "150", unitPrice: "1000.00" },
      "line-2": { orderedQty: "1", unitPrice: "200000.00" },
    },
    onLineChange: () => undefined,
    selection: {
      enabled: true,
      selectableIds: ["line-1", "line-2"],
      selectedIds: [],
      onChange: () => undefined,
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Panel Light")).toBeVisible();
    await expect(canvas.getByText("₹1,000.00")).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: "Unit price for ITC" })
    ).toBeVisible();
  },
};

export const DuplicateItemHidden: Story = {
  args: {
    readOnly: false,
    lines: [
      {
        id: "line-1",
        lineNo: 1,
        itemId: "item-1",
        uom: "Nos",
        orderedQty: "150",
        issuedQty: "0",
        unitPrice: "1000.00",
        lineTotal: "150000.00",
        taxRate: null,
        supplyTypeSnapshot: "goods",
        itemName: "Panel Light",
        skuCode: "qeqwrqwrrqwr",
      },
    ],
    drafts: {
      "line-1": { orderedQty: "150", unitPrice: "1000.00" },
    },
    onLineChange: fn(),
    newRows: {
      rows: [
        {
          key: "new-1",
          itemId: "",
          orderedQty: "1",
          unitPrice: "",
        },
      ],
      itemGroups: [
        {
          label: "Items",
          items: [
            { id: "item-1", itemName: "Panel Light" },
            { id: "item-2", itemName: "COB Light" },
          ],
        },
      ],
      itemsById: new Map(),
      onRowsChange: fn(),
    },
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Panel Light")).toBeVisible();
    await userEvent.click(canvas.getByPlaceholderText("Search items..."));
    await expect(
      canvas.getByRole("option", { name: /COB Light/ })
    ).toBeVisible();
    await expect(
      canvas.queryByRole("option", { name: /Panel Light/ })
    ).not.toBeInTheDocument();
  },
};

function IssuedQuantityFloorStory() {
  const [quantity, setQuantity] = useState("150");
  return (
    <SalesOrderLinesTable
      readOnly={false}
      lines={[
        {
          id: "line-1",
          lineNo: 1,
          itemId: "item-1",
          uom: "Nos",
          orderedQty: "150",
          issuedQty: "100",
          billedQty: "0",
          unitPrice: "1000.00",
          lineTotal: "150000.00",
          taxRate: null,
          supplyTypeSnapshot: "goods",
          itemName: "Panel Light",
          skuCode: "ARK-PL",
        },
      ]}
      drafts={{
        "line-1": { orderedQty: quantity, unitPrice: "1000.00" },
      }}
      onLineChange={(_, patch) => {
        if (patch.orderedQty !== undefined) setQuantity(patch.orderedQty);
      }}
    />
  );
}

export const OrderedQtyIssuedFloor: Story = {
  args: {
    readOnly: false,
    lines: [],
  },
  render: () => <IssuedQuantityFloorStory />,
  play: async ({ canvas, userEvent }) => {
    const quantity = canvas.getByRole("textbox", {
      name: "Quantity for Panel Light",
    });
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "40");
    await expect(canvas.getByText("Below issued qty")).toBeVisible();
    await userEvent.tab();
    await expect(quantity).toHaveValue("100");
  },
};
