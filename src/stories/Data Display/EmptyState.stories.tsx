import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

const meta = {
  title: "Data Display/EmptyState",
  component: EmptyState,
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAction: Story = {
  args: {
    title: "No enquiries yet",
    description: "Create the first enquiry to start the sales pipeline.",
  },
  render: (args) => (
    <EmptyState {...args}>
      <Button size="sm">New enquiry</Button>
    </EmptyState>
  ),
};
