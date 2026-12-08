import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const meta = {
  title: "Primitives/Radio Group",
  component: RadioGroup,
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

function Options({ disabled }: { disabled?: boolean }) {
  return (
    <RadioGroup
      defaultValue="quotation"
      disabled={disabled}
      className="max-w-xs"
    >
      <div className="flex items-center gap-2">
        <RadioGroupItem value="enquiry" id="rg-enquiry" disabled={disabled} />
        <Label htmlFor="rg-enquiry">Enquiry</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem
          value="quotation"
          id="rg-quotation"
          disabled={disabled}
        />
        <Label htmlFor="rg-quotation">Quotation</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="order" id="rg-order" disabled={disabled} />
        <Label htmlFor="rg-order">Sales Order</Label>
      </div>
    </RadioGroup>
  );
}

export const Default: Story = {
  render: () => <Options />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByLabelText("Enquiry"));
    await expect(canvas.getByLabelText("Enquiry")).toBeChecked();
  },
};

export const Disabled: Story = {
  render: () => <Options disabled />,
};

export const Horizontal: Story = {
  render: () => (
    <RadioGroup
      defaultValue="a"
      className="flex max-w-md flex-row items-center gap-4"
    >
      <div className="flex items-center gap-2">
        <RadioGroupItem value="a" id="h-a" />
        <Label htmlFor="h-a">A</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="b" id="h-b" />
        <Label htmlFor="h-b">B</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="c" id="h-c" />
        <Label htmlFor="h-c">C</Label>
      </div>
    </RadioGroup>
  ),
};
