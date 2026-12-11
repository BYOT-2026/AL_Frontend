import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  PriceListDrawer,
  type PriceListRow,
} from "@/components/erp/price-list-drawer";

const rows: PriceListRow[] = [
  {
    id: "1",
    itemName: "LED Panel 18W",
    partNumber: "LP-18",
    brand: "arkah",
    uom: "Nos",
    dlpLabel: "510.00",
  },
  {
    id: "2",
    itemName: "COB Spotlight 12W",
    partNumber: "CS-12",
    brand: "phillips",
    uom: "Nos",
    dlpLabel: "340.00",
  },
  {
    id: "3",
    itemName: "Commercial Track Light Kit With Extended Warranty",
    partNumber: "ARK-TRACK-20W-WW-EXTENDED",
    brand: "arkah",
    uom: "Box",
    dlpLabel: "1890.50",
  },
];

function Demo({
  demoRows = rows,
  footer,
}: {
  demoRows?: PriceListRow[];
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open price list</Button>
      <PriceListDrawer
        open={open}
        onOpenChange={setOpen}
        description="3 active items."
        rows={demoRows}
        footer={footer}
      />
    </>
  );
}

const meta = {
  title: "ERP Components/PriceListDrawer",
  render: () => <Demo />,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("LED Panel 18W")).toBeInTheDocument();
  },
};

export const Empty: Story = {
  render: () => <Demo demoRows={[]} />,
};

export const LongContent: Story = {
  render: () => <Demo demoRows={[rows[2]]} />,
};

export const WithFooterAction: Story = {
  render: () => <Demo footer={<Button size="sm">Export</Button>} />,
};

export const SearchFilter: Story = {
  render: () => <Demo />,
  play: async ({ canvas }) => {
    const search = await canvas.findByLabelText("Search price list");
    await userEvent.type(search, "COB");
    await expect(canvas.getByText("COB Spotlight 12W")).toBeInTheDocument();
  },
};