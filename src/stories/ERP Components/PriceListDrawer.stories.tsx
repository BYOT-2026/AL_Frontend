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
    itemCode: "LP-18",
    itemName: "LED Panel 18W",
    dlpLabel: "₹510",
    status: "Increased",
  },
  {
    id: "2",
    itemCode: "CS-12",
    itemName: "COB Spotlight 12W",
    dlpLabel: "₹340",
    status: "Unchanged",
  },
  {
    id: "3",
    itemCode: "ARK-TRACK-20W-WW-EXTENDED",
    itemName: "Commercial Track Light Kit With Extended Warranty",
    dlpLabel: "₹1,890.50",
    status: "Decreased",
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
