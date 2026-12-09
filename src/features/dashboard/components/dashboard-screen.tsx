"use client";

import * as React from "react";
import {
  Bell,
  Boxes,
  LayoutDashboard,
  Package,
  Search,
  ShoppingCart,
  Users,
} from "lucide-react";

import { ThemeBackground } from "@/components/branding/theme-background";
import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { AppShell } from "@/components/layouts/app-shell";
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
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ConfigurationMenu } from "@/features/dashboard/components/configuration-menu";
import { UserAccountMenu } from "@/features/dashboard/components/user-account-menu";
import type { ConfigurationOptionId } from "@/features/dashboard/lib/configuration-options";
import { resolveAvatarInitials } from "@/features/profile/lib/avatar-display";
import { cn } from "@/lib/utils";

/** Nav labels + lucide icons used in Storybook Layouts / Iconography stories. */
const MAIN_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "crm", label: "CRM", icon: Users },
  { id: "buying", label: "Buying", icon: ShoppingCart },
  { id: "selling", label: "Selling", icon: Package },
  { id: "stock", label: "Stock", icon: Boxes },
] as const;

export type DashboardScreenProps = {
  className?: string;
  children?: React.ReactNode;
  /** Shown beside the wordmark in AppHeader (e.g. Profile). */
  headerTitle?: React.ReactNode;
  /** Top-right AppHeader actions (e.g. profile Save). */
  headerActions?: React.ReactNode;
  /** Controlled active nav id; defaults to internal state when omitted. */
  activeNavId?: string;
  onNavSelect?: (id: string) => void;
  /** Initials shown in the bottom-rail avatar. */
  avatarInitials?: string;
  /** Account username for avatar tooltip when names are unset. */
  username?: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string | null;
  onProfile?: () => void;
  onSignOut?: () => void;
  /** Fired when an option is chosen in the Configuration flyout. */
  onConfigurationSelect?: (optionId: ConfigurationOptionId) => void;
};

/**
 * Post-login dashboard chrome: floating pill utility + main nav clusters,
 * bottom Avatar — matching the approved rail reference. No IAM yet.
 */
export function DashboardScreen({
  className,
  children,
  headerTitle,
  headerActions,
  activeNavId: controlledActiveId,
  onNavSelect,
  avatarInitials,
  username = "demo",
  firstName = "",
  lastName = "",
  avatarUrl = null,
  onProfile,
  onSignOut,
  onConfigurationSelect,
}: DashboardScreenProps) {
  const [uncontrolledActiveId, setUncontrolledActiveId] =
    React.useState<string>("crm");
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  const [configurationOpen, setConfigurationOpen] = React.useState(false);
  const activeNavId = controlledActiveId ?? uncontrolledActiveId;
  const resolvedInitials =
    avatarInitials ?? resolveAvatarInitials(username, firstName, lastName);
  const railMenuOpen = accountMenuOpen || configurationOpen;

  const handleNavSelect = (id: string) => {
    if (controlledActiveId === undefined) {
      setUncontrolledActiveId(id);
    }
    onNavSelect?.(id);
  };

  const handleConfigurationOpenChange = (open: boolean) => {
    setConfigurationOpen(open);
    if (open) {
      handleNavSelect("configuration");
    }
  };

  const handleConfigurationSelect = (optionId: ConfigurationOptionId) => {
    onConfigurationSelect?.(optionId);
  };

  return (
    <TooltipProvider>
      <AppShell
        className={cn(className)}
        background={<ThemeBackground />}
        header={
          <AppHeader
            brand={<AppWordmark className="leading-none" />}
            title={headerTitle}
            actions={headerActions}
            className="pt-4 sm:pt-5"
          />
        }
        sidebar={
          <AppSidebar
            footer={
              <UserAccountMenu
                initials={resolvedInitials}
                username={username}
                firstName={firstName}
                lastName={lastName}
                avatarUrl={avatarUrl}
                onOpenChange={setAccountMenuOpen}
                onProfile={onProfile}
                onSignOut={onSignOut}
              />
            }
          >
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
              items={[...MAIN_NAV_ITEMS]}
              activeId={activeNavId}
              onSelect={handleNavSelect}
              trailing={
                <ConfigurationMenu
                  active={activeNavId === "configuration" || configurationOpen}
                  onOpenChange={handleConfigurationOpenChange}
                  onSelectOption={handleConfigurationSelect}
                />
              }
            />
          </AppSidebar>
        }
      >
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col transition-transform duration-200 ease-out",
            railMenuOpen && "translate-x-20"
          )}
          aria-label="Dashboard content"
        >
          {children}
        </div>
      </AppShell>
    </TooltipProvider>
  );
}
