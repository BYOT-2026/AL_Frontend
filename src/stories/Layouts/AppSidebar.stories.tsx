import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Boxes, LayoutDashboard, ShoppingCart } from "lucide-react";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { NavigationMenu } from "@/components/layouts/navigation-menu";

const meta = {
  title: "Layouts/AppSidebar",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Narrow rail container (V8 w-16). Compose with NavigationMenu. No hardcoded routes.",
      },
    },
    a11y: { test: "error" },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex h-80 overflow-hidden rounded-xl border">
      <AppSidebar>
        <NavigationMenu
          items={[
            { id: "crm", label: "CRM", icon: LayoutDashboard },
            { id: "sales", label: "Sales", icon: ShoppingCart },
            { id: "stock", label: "Stock", icon: Boxes },
          ]}
          activeId="crm"
          onSelect={() => {}}
        />
      </AppSidebar>
      <div className="text-muted-foreground flex flex-1 items-center justify-center text-sm">
        Content
      </div>
    </div>
  ),
};
