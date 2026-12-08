import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const meta = { title: "Composites/Popover", component: Popover } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline">Open</Button>} />
      <PopoverContent className="text-sm">Popover content</PopoverContent>
    </Popover>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open" }));
    await expect(
      await canvas.findByText("Popover content")
    ).toBeInTheDocument();
  },
};

export const LongContent: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline">Details</Button>} />
      <PopoverContent className="max-h-48 overflow-y-auto text-sm">
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} className="py-1">
            Allocation note line {i + 1}
          </p>
        ))}
      </PopoverContent>
    </Popover>
  ),
};
