import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ScrollArea } from "@/components/ui/scroll-area";

const meta = {
  title: "Layouts/ScrollArea",
  component: ScrollArea,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ScrollArea className="h-40 w-64 rounded-md border p-3 text-sm">
      {Array.from({ length: 20 }, (_, i) => (
        <p key={i} className="py-1">
          Row {i + 1}
        </p>
      ))}
    </ScrollArea>
  ),
};

export const HorizontalOverflow: Story = {
  render: () => (
    <ScrollArea className="h-24 w-64 rounded-md border p-3 text-sm whitespace-nowrap">
      <div className="flex w-max gap-4">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="rounded-md border px-3 py-1">
            Chip {i + 1}
          </span>
        ))}
      </div>
    </ScrollArea>
  ),
};

export const DenseList: Story = {
  render: () => (
    <ScrollArea className="h-48 w-80 rounded-md border">
      <ul className="divide-border divide-y text-sm">
        {Array.from({ length: 40 }, (_, i) => (
          <li key={i} className="px-3 py-2">
            Catalogue row {i + 1}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
};
