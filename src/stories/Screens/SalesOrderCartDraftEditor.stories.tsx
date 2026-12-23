import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import {
  SalesOrderCartDraftEditor,
  type SalesOrderCartDraftRow,
} from "@/features/sales-order/components/sales-order-cart-draft-editor";
import type { Item } from "@/features/item/model/item.types";

const serviceItem = {
  id: "itc",
  skuName: "ITC",
  typeOfSupply: "services",
  dlp: "200000.00",
} as Item;

function ServiceDraftStory() {
  const [rows, setRows] = useState<SalesOrderCartDraftRow[]>([
    { key: "row-1", itemId: "itc", orderedQty: "1", unitPrice: "200000.00" },
  ]);
  return (
    <SalesOrderCartDraftEditor
      rows={rows}
      itemGroups={[{ label: "Items", items: [{ id: "itc", itemName: "ITC" }] }]}
      itemsById={new Map([[serviceItem.id, serviceItem]])}
      onRowsChange={setRows}
    />
  );
}

const meta = {
  component: SalesOrderCartDraftEditor,
} satisfies Meta<typeof SalesOrderCartDraftEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ServiceQuantityDash: Story = {
  args: {
    rows: [],
    itemGroups: [],
    itemsById: new Map(),
    onRowsChange: () => undefined,
  },
  render: () => <ServiceDraftStory />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("ITC")).toBeVisible();
    await expect(
      canvas.queryByRole("textbox", { name: "Ordered quantity row 1" })
    ).not.toBeInTheDocument();
  },
};
