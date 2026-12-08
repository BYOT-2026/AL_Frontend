import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const meta = {
  title: "Primitives/Select",
  component: Select,
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Select defaultValue="crm">
      <SelectTrigger aria-label="Module">
        <SelectValue placeholder="Module" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="crm">CRM</SelectItem>
          <SelectItem value="sales">Sales</SelectItem>
          <SelectItem value="stock">Stock</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Module" }));
    await userEvent.click(await canvas.findByRole("option", { name: "Sales" }));
    await expect(
      canvas.getByRole("combobox", { name: "Module" })
    ).toHaveTextContent("Sales");
  },
};

export const Small: Story = {
  render: () => (
    <Select defaultValue="crm">
      <SelectTrigger size="sm" aria-label="Module">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="crm">CRM</SelectItem>
        <SelectItem value="sales">Sales</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select disabled defaultValue="crm">
      <SelectTrigger aria-label="Module">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="crm">CRM</SelectItem>
      </SelectContent>
    </Select>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("combobox", { name: "Module" })
    ).toBeDisabled();
  },
};

export const LongOptions: Story = {
  render: () => (
    <div className="max-w-xs">
      <Select defaultValue="a">
        <SelectTrigger className="w-full" aria-label="Item">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">
            Commercial track light package with spare drivers
          </SelectItem>
          <SelectItem value="b">
            LED panel 18W warm white emergency pack
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};
