import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";

const meta = {
  component: PageContentSkeleton,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="dark bg-background text-foreground min-h-dvh">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageContentSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Table: Story = {
  args: {
    variant: "table",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeInTheDocument();
    await expect(
      canvas.getByRole("status").querySelectorAll('[data-slot="skeleton"]')
        .length
    ).toBeGreaterThan(0);
  },
};

export const Form: Story = {
  args: {
    variant: "form",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeInTheDocument();
    await expect(
      canvas.getByRole("status").querySelectorAll('[data-slot="skeleton"]')
        .length
    ).toBeGreaterThan(0);
  },
};
