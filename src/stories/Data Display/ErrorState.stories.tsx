import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";

const meta = {
  title: "Data Display/ErrorState",
  component: ErrorState,
} satisfies Meta<typeof ErrorState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithRetry: Story = {
  args: {
    title: "Failed to load stock",
    description: "The catalogue request timed out.",
  },
  render: (args) => (
    <ErrorState {...args}>
      <Button size="sm" variant="outline">
        Retry
      </Button>
    </ErrorState>
  ),
};
