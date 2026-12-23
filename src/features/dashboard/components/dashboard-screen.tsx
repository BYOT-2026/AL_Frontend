"use client";

import * as React from "react";
import {
  Banknote,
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
  RAIL_FLYOUT_MAIN_INSET_OPEN_CLASS,
  SIDEBAR_DESKTOP_VISIBLE_CLASS,
  SidebarCluster,
  sidebarRailIconClass,
} from "@/components/layouts/app-sidebar";
import {
  MOBILE_BOTTOM_NAV_ICON_BUTTON_CLASS,
  MobileDashboardNav,
} from "@/components/layouts/mobile-dashboard-nav";
import { useIsMobileLayout } from "@/lib/hooks/use-match-media";
import { MainModuleNavigation } from "@/features/dashboard/components/main-module-navigation";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NotificationBellIcon } from "@/features/activity/components/notification-bell-icon";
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
  { id: "selling", label: "Selling", icon: Banknote },
  { id: "stock", label: "Stock", icon: Package },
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
  /** Module flyouts and Overview — client routes. */
  onNavigate?: (href: string) => void;
  /** Opens the global page search command palette. */
  onSearch?: () => void;
  /** Opens the activities notifications dialog. */
  onNotificationsOpen?: () => void;
  /** Pending follow-ups — drives bell ring animation and aria-label. */
  pendingNotificationCount?: number;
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
  onNavigate,
  onSearch,
  onNotificationsOpen,
  pendingNotificationCount = 0,
}: DashboardScreenProps) {
  const ringNotifications = pendingNotificationCount > 0;
  const notificationsAriaLabel =
    pendingNotificationCount > 0
      ? `Notifications, ${pendingNotificationCount} pending follow-up${
          pendingNotificationCount === 1 ? "" : "s"
        }`
      : "Notifications";
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  const [configurationOpen, setConfigurationOpen] = React.useState(false);
  const [moduleFlyoutOpen, setModuleFlyoutOpen] = React.useState(false);
  const activeNavId = controlledActiveId;
  const resolvedInitials =
    avatarInitials ?? resolveAvatarInitials(username, firstName, lastName);
  const railFlyoutOpen =
    accountMenuOpen || configurationOpen || moduleFlyoutOpen;
  const showRailTooltips = !railFlyoutOpen;

  const handleConfigurationOpenChange = (open: boolean) => {
    setConfigurationOpen(open);
  };

  const handleConfigurationSelect = (optionId: ConfigurationOptionId) => {
    onConfigurationSelect?.(optionId);
  };

  const isMobileLayout = useIsMobileLayout();
  const flyoutMenuSide = isMobileLayout ? "top" : "right";
  const flyoutMenuAlign = isMobileLayout ? "end" : "center";

  return (
    <TooltipProvider>
      <AppShell
        className={cn(className)}
        background={<ThemeBackground />}
        header={
          <AppHeader
            brand={
              <AppWordmark>
                <span className="md:hidden">Arkah</span>
                <span className="hidden md:inline">Arkah Lighting</span>
              </AppWordmark>
            }
            title={headerTitle}
            actions={headerActions}
            className="pt-4 sm:pt-5"
          />
        }
        sidebar={
          <AppSidebar
            className={SIDEBAR_DESKTOP_VISIBLE_CLASS}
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
                showTooltip={showRailTooltips}
              />
            }
          >
            <SidebarCluster aria-label="Quick actions">
              <Tooltip disabled={!showRailTooltips}>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Search pages"
                      className={sidebarRailIconClass}
                      onClick={() => onSearch?.()}
                    >
                      <Search className="h-5 w-5" aria-hidden />
                    </Button>
                  }
                />
                <TooltipContent side="right">
                  Search pages
                  <span className="text-muted-foreground ml-1.5 text-xs">
                    ⌘K
                  </span>
                </TooltipContent>
              </Tooltip>
              <Tooltip disabled={!showRailTooltips}>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={notificationsAriaLabel}
                      className={sidebarRailIconClass}
                      onClick={() => onNotificationsOpen?.()}
                    >
                      <NotificationBellIcon
                        pending={ringNotifications}
                        className="h-5 w-5"
                      />
                    </Button>
                  }
                />
                <TooltipContent side="right">Notifications</TooltipContent>
              </Tooltip>
            </SidebarCluster>

            <MainModuleNavigation
              items={[...MAIN_NAV_ITEMS]}
              activeId={activeNavId}
              onNavigate={onNavigate}
              onFlyoutOpenChange={setModuleFlyoutOpen}
              showTooltip={showRailTooltips}
              trailing={
                <ConfigurationMenu
                  active={activeNavId === "configuration" || configurationOpen}
                  onOpenChange={handleConfigurationOpenChange}
                  onSelectOption={handleConfigurationSelect}
                  menuSide={flyoutMenuSide}
                  menuAlign={flyoutMenuAlign}
                  showTooltip={showRailTooltips}
                />
              }
            />
          </AppSidebar>
        }
      >
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col transition-[margin-left] duration-200 ease-out",
            railFlyoutOpen && RAIL_FLYOUT_MAIN_INSET_OPEN_CLASS
          )}
          aria-label="Dashboard content"
        >
          {children}
        </div>
        <MobileDashboardNav
          className="md:hidden"
          scrollTrailing={
            <MainModuleNavigation
              items={[...MAIN_NAV_ITEMS]}
              activeId={activeNavId}
              layout="bottom-tab"
              onNavigate={onNavigate}
              onFlyoutOpenChange={setModuleFlyoutOpen}
              trailing={
                <ConfigurationMenu
                  layout="bottom-tab"
                  active={activeNavId === "configuration" || configurationOpen}
                  onOpenChange={handleConfigurationOpenChange}
                  onSelectOption={handleConfigurationSelect}
                  menuSide="top"
                  menuAlign="end"
                  showTooltip={false}
                />
              }
            />
          }
          trailing={
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Search pages"
                className={MOBILE_BOTTOM_NAV_ICON_BUTTON_CLASS}
                onClick={() => onSearch?.()}
              >
                <Search className="size-5" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={notificationsAriaLabel}
                className={MOBILE_BOTTOM_NAV_ICON_BUTTON_CLASS}
                onClick={() => onNotificationsOpen?.()}
              >
                <NotificationBellIcon
                  pending={ringNotifications}
                  className="size-5"
                />
              </Button>
              <UserAccountMenu
                initials={resolvedInitials}
                username={username}
                firstName={firstName}
                lastName={lastName}
                avatarUrl={avatarUrl}
                onOpenChange={setAccountMenuOpen}
                onProfile={onProfile}
                onSignOut={onSignOut}
                menuSide="top"
                menuAlign="end"
                showTooltip={false}
              />
            </>
          }
        />
      </AppShell>
    </TooltipProvider>
  );
}
