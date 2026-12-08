import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ContentArea } from "@/components/layouts/page";

const meta = {
  title: "Layouts/ContentArea",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Primary content region under PageHeader.",
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ContentArea className="rounded-xl border p-4">
      <p className="text-muted-foreground text-sm">Content area sample.</p>
    </ContentArea>
  ),
};
