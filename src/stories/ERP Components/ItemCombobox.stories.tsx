import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ItemCombobox } from "@/components/erp/item-combobox";

const groups = [
  {
    label: "Items",
    items: [
      {
        id: "1",
        itemName: "LED Panel 18W",
        itemCode: "LP-18",
        brand: "Arkah",
        uom: "Nos",
      },
      {
        id: "2",
        itemName: "COB Spotlight 12W",
        itemCode: "CS-12",
        brand: "Arkah",
        uom: "Nos",
      },
      {
        id: "3",
        itemName:
          "Commercial Track Light Kit With Extended Warranty And Installation Accessories",
        itemCode: "ARK-TRACK-20W-WW-EXTENDED",
        brand: "Arkah Lighting",
        itemGroup: "Track Systems",
        uom: "Nos",
      },
    ],
  },
];

function Demo({
  initial = "",
  demoGroups = groups,
  onCreateOptional,
}: {
  initial?: string;
  demoGroups?: typeof groups;
  onCreateOptional?: () => void;
}) {
  const [value, setValue] = React.useState(initial);
  return (
    <div className="max-w-sm">
      <ItemCombobox
        value={value}
        onValueChange={setValue}
        groups={demoGroups}
        onCreateOptional={onCreateOptional}
      />
    </div>
  );
}

const meta = {
  title: "ERP Components/ItemCombobox",
  render: () => <Demo />,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox"));
    await expect(await canvas.findByText("LED Panel 18W")).toBeInTheDocument();
  },
};

export const Selected: Story = {
  render: () => <Demo initial="1" />,
};

export const Empty: Story = {
  render: () => <Demo demoGroups={[{ label: "Items", items: [] }]} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox"));
  },
};

export const WithCreateAction: Story = {
  render: () => <Demo onCreateOptional={fn()} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox"));
    await expect(
      await canvas.findByRole("button", { name: "Create item" })
    ).toBeInTheDocument();
  },
};

export const LongContent: Story = {
  render: () => <Demo initial="3" />,
};
