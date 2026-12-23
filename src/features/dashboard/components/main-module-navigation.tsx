"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import {
  SidebarCluster,
  sidebarRailIconActiveClass,
  sidebarRailIconClass,
} from "@/components/layouts/app-sidebar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { ModuleNavMenu } from "@/features/dashboard/components/module-nav-menu";
import { filterModuleNavOptionsForUser } from "@/features/dashboard/lib/filter-module-nav-options";
import {
  isMasterModuleNavId,
  moduleNavOptionsFor,
} from "@/features/dashboard/lib/module-nav-options";
import { cn } from "@/lib/utils";

export type MainNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

const DASHBOARD_ROUTE = "/dashboard";

export type MainModuleNavigationProps = {
  items: MainNavItem[];
  activeId?: string;
  layout?: "rail" | "bottom-tab";
  onFlyoutOpenChange?: (open: boolean) => void;
  onNavigate?: (href: string) => void;
  trailing?: React.ReactNode;
  className?: string;
  showTooltip?: boolean;
};

/**
 * Overview uses a direct link; CRM / Stock / … open a module flyout with master routes.
 */
export function MainModuleNavigation({
  items,
  activeId,
  layout = "rail",
  onFlyoutOpenChange,
  onNavigate,
  trailing,
  className,
  showTooltip = true,
}: MainModuleNavigationProps) {
  const { hasPermission } = useAuth();
  const [openModuleId, setOpenModuleId] = React.useState<string | null>(null);

  const menuSide = layout === "bottom-tab" ? "top" : "right";
  const menuAlign = layout === "bottom-tab" ? "end" : "center";

  const renderOverview = (item: MainNavItem) => {
    const Icon = item.icon;
    const isActive = activeId === item.id;

    const button = (
      <Button
        type="button"
        variant="ghost"
        size={layout === "bottom-tab" ? "default" : "icon"}
        aria-label={item.label}
        aria-current={isActive ? "page" : undefined}
        onClick={() => onNavigate?.(DASHBOARD_ROUTE)}
        className={cn(
          layout === "rail" && sidebarRailIconClass,
          layout === "rail" && isActive && sidebarRailIconActiveClass,
          layout === "bottom-tab" &&
            "text-muted-foreground hover:bg-muted/60 hover:text-foreground flex h-auto min-h-11 min-w-[4.5rem] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] leading-tight font-medium",
          layout === "bottom-tab" &&
            isActive &&
            "bg-muted/80 text-foreground font-semibold"
        )}
      >
        <Icon
          className={cn(
            "shrink-0",
            layout === "bottom-tab" ? "size-5" : "h-5 w-5"
          )}
          aria-hidden
        />
        {layout === "bottom-tab" ? (
          <span className="max-w-[5rem] truncate text-center">
            {item.label}
          </span>
        ) : null}
      </Button>
    );

    if (layout === "rail") {
      return (
        <Tooltip key={item.id} disabled={!showTooltip}>
          <TooltipTrigger render={button} />
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
      );
    }

    return button;
  };

  const renderModule = (item: MainNavItem) => {
    if (!isMasterModuleNavId(item.id)) {
      return null;
    }

    const isActive = activeId === item.id;

    return (
      <ModuleNavMenu
        key={item.id}
        moduleId={item.id}
        label={item.label}
        icon={item.icon}
        options={filterModuleNavOptionsForUser(
          moduleNavOptionsFor(item.id),
          hasPermission
        )}
        layout={layout}
        active={isActive || openModuleId === item.id}
        onOpenChange={(open) => {
          setOpenModuleId(open ? item.id : null);
          onFlyoutOpenChange?.(open);
        }}
        onNavigate={onNavigate}
        menuSide={menuSide}
        menuAlign={menuAlign}
        showTooltip={layout === "rail" && showTooltip}
      />
    );
  };

  if (layout === "bottom-tab") {
    return (
      <>
        {items.map((item) => (
          <li key={item.id} className="flex shrink-0 list-none">
            {item.id === "overview" ? renderOverview(item) : renderModule(item)}
          </li>
        ))}
        {trailing ? (
          <li className="flex shrink-0 list-none">{trailing}</li>
        ) : null}
      </>
    );
  }

  return (
    <SidebarCluster aria-label="Main navigation" className={className}>
      {items.map((item) =>
        item.id === "overview" ? renderOverview(item) : renderModule(item)
      )}
      {trailing}
    </SidebarCluster>
  );
}
