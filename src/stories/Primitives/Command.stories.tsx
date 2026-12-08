import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

const meta = {
  title: "Primitives/Command",
  component: Command,
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Command className="border-border max-w-md rounded-lg border">
      <CommandInput placeholder="Type a command…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem>CRM</CommandItem>
          <CommandItem>Sales</CommandItem>
          <CommandItem>Stock</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByPlaceholderText("Type a command…"), "Sal");
    await expect(canvas.getByText("Sales")).toBeInTheDocument();
  },
};

export const Empty: Story = {
  render: () => (
    <Command className="border-border max-w-md rounded-lg border">
      <CommandInput placeholder="Type a command…" value="zzzz" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem>CRM</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
};
