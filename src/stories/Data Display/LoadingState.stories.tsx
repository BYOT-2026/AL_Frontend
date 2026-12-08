import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LoadingState } from "@/components/ui/loading-state";

const meta = {
  title: "Data Display/LoadingState",
  component: LoadingState,
  argTypes: { label: { control: "text" } },
} satisfies Meta<typeof LoadingState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const CustomLabel: Story = { args: { label: "Loading catalogue…" } };
