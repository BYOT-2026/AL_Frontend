import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { AppHeaderBreadcrumb } from "@/components/shared/app-header-breadcrumb";
import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { StatusBadge } from "@/components/ui/status-badge";

const meta = {
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithStatusBadges: Story = {
  render: () => (
    <AppHeaderBreadcrumb
      segments={[
        { label: "Selling", href: "/selling" },
        { label: "Final Order" },
        { label: "FO-26-27-001" },
      ]}
      trailing={
        <DocumentHeaderStatusBadges>
          <StatusBadge status="Billed" />
          <StatusBadge status="Saved" />
        </DocumentHeaderStatusBadges>
      }
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("FO-26-27-001")).toBeVisible();
    await expect(canvas.getByText("Billed")).toBeVisible();
    await expect(canvas.getByText("Saved")).toBeVisible();
  },
};
