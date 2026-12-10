import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Banknote,
  Bell,
  LayoutDashboard,
  Package,
  Search,
  ShoppingCart,
  Users,
} from "lucide-react";

import {
  AppSidebar,
  SidebarCluster,
  sidebarRailIconClass,
} from "@/components/layouts/app-sidebar";
import { NavigationMenu } from "@/components/layouts/navigation-menu";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ConfigurationMenu } from "@/features/dashboard/components/configuration-menu";
import { UserAccountMenu } from "@/features/dashboard/components/user-account-menu";

const meta = {
  title: "Layouts/AppSidebar",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Narrow rail container (V8 w-16). Compose with SidebarCluster, NavigationMenu, and optional footer (Avatar). No hardcoded routes.",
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
            { id: "stock", label: "Stock", icon: Package },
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

export const WithUtilityAndFooter: Story = {
  name: "Utility clusters + Avatar footer",
  render: () => (
    <div className="dark flex h-[520px] overflow-hidden rounded-xl border bg-zinc-950">
      <AppSidebar footer={<UserAccountMenu initials="DM" />}>
        <SidebarCluster aria-label="Quick actions">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Search"
                  className={sidebarRailIconClass}
                >
                  <Search className="h-5 w-5" aria-hidden />
                </Button>
              }
            />
            <TooltipContent side="right">Search</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Notifications"
                  className={sidebarRailIconClass}
                >
                  <Bell className="h-5 w-5" aria-hidden />
                </Button>
              }
            />
            <TooltipContent side="right">Notifications</TooltipContent>
          </Tooltip>
        </SidebarCluster>
        <NavigationMenu
          items={[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "crm", label: "CRM", icon: Users },
            { id: "buying", label: "Buying", icon: ShoppingCart },
            { id: "selling", label: "Selling", icon: Banknote },
            { id: "stock", label: "Stock", icon: Package },
          ]}
          activeId="crm"
          onSelect={() => {}}
          trailing={<ConfigurationMenu />}
        />
      </AppSidebar>
      <div className="text-muted-foreground flex flex-1 items-center justify-center text-sm">
        Content
      </div>
    </div>
  ),
};
