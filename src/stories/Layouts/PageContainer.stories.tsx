import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PageContainer } from "@/components/layouts/page";

const meta = {
  title: "Layouts/PageContainer",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Scrollable page shell with standard horizontal padding (px-6 / sm:px-8).",
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <PageContainer className="max-w-xl rounded-xl border">
      <p className="text-sm">Page container sample content.</p>
    </PageContainer>
  ),
};
