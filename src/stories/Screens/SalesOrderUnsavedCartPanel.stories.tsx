import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { Item } from "@/features/item/model/item.types";
import { SalesOrderUnsavedCartPanel } from "@/features/sales-order/components/sales-order-unsaved-cart-panel";
import type { SalesOrderCartDraftRow } from "@/features/sales-order/components/sales-order-cart-draft-editor";

const panelItem = {
  id: "item-1",
  skuName: "LED Panel 18W",
  typeOfSupply: "goods",
  dlp: "90.00",
} as Item;

const inventory: InventoryItem = {
  itemId: "item-1",
  skuCode: "ARK-18W",
  itemName: "LED Panel 18W",
  brand: null,
  uom: "Nos",
  status: "active",
  category: null,
  total: "1.500",
  facilities: [
    {
      facilityId: "store",
      facilityName: "Store 1",
      facilityKind: "store",
      onHand: "1.500",
    },
  ],
};

function UnsavedCartStory({
  rows: initialRows,
}: {
  rows: SalesOrderCartDraftRow[];
}) {
  const [rows, setRows] = useState(initialRows);
  return (
    <SalesOrderUnsavedCartPanel
      rows={rows}
      itemGroups={[
        {
          label: "Items",
          items: [{ id: "item-1", itemName: "LED Panel 18W" }],
        },
      ]}
      itemsById={new Map([[panelItem.id, panelItem]])}
      inventoryByItemId={new Map([[inventory.itemId, inventory]])}
      onRowsChange={setRows}
    />
  );
}

const meta = {
  component: SalesOrderUnsavedCartPanel,
  args: {
    rows: [
      {
        key: "row-1",
        itemId: "item-1",
        orderedQty: "4",
        unitPrice: "90.00",
      },
    ],
    itemGroups: [
      {
        label: "Items",
        items: [{ id: "item-1", itemName: "LED Panel 18W" }],
      },
    ],
    itemsById: new Map([[panelItem.id, panelItem]]),
    inventoryByItemId: new Map([[inventory.itemId, inventory]]),
    onRowsChange: fn(),
  },
} satisfies Meta<typeof SalesOrderUnsavedCartPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const DraftRows: Story = {
  render: (args) => <UnsavedCartStory rows={args.rows} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Sales Cart summary")).toBeVisible();
    await expect(
      canvas.getByText("Confirm the Sales Order before creating slips.")
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Create Regular Slip" })
    ).toBeDisabled();
    await expect(canvas.getByText("2.5")).toBeVisible();
  },
};

export const EmptyRow: Story = {
  args: {
    rows: [
      {
        key: "row-1",
        itemId: "",
        orderedQty: "1",
        unitPrice: "",
      },
    ],
  },
  render: (args) => <UnsavedCartStory rows={args.rows} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "Unissued and Unbilled" })
    ).toBeVisible();
    await expect(
      canvas.getByText("No unbilled slips on this page.")
    ).toBeVisible();
  },
};
