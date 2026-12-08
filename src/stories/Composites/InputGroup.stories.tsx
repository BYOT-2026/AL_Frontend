import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SearchIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

const meta = {
  title: "Composites/InputGroup",
  component: InputGroup,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>₹</InputGroupAddon>
      <InputGroupInput aria-label="Amount" placeholder="0.00" />
    </InputGroup>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput aria-label="Search" placeholder="Search…" />
    </InputGroup>
  ),
};

export const WithButton: Story = {
  render: () => (
    <InputGroup className="max-w-sm">
      <InputGroupInput aria-label="Coupon" placeholder="Coupon code" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton>Apply</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const Disabled: Story = {
  render: () => (
    <InputGroup className="max-w-sm" data-disabled>
      <InputGroupAddon>₹</InputGroupAddon>
      <InputGroupInput aria-label="Amount" disabled defaultValue="100.00" />
    </InputGroup>
  ),
};
