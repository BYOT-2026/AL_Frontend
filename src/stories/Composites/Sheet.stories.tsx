import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const meta = { title: "Composites/Sheet", component: Sheet } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="outline">Open sheet</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Details</SheetTitle>
          <SheetDescription>Sheet / drawer presentation.</SheetDescription>
        </SheetHeader>
        <p className="text-muted-foreground text-sm">Body content</p>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open sheet" }));
    await expect(
      await canvas.findByRole("heading", { name: "Details" })
    ).toBeInTheDocument();
  },
};

export const LongContent: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="outline">Open</Button>} />
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Price rows</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-2 text-sm">
          {Array.from({ length: 30 }, (_, i) => (
            <p key={i}>Row {i + 1}</p>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  ),
};
