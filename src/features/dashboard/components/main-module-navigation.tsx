"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { SidebarCluster } from "@/components/layouts/app-sidebar";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { ModuleNavMenu } from "@/features/dashboard/components/module-nav-menu";
import { filterModuleNavOptionsForUser } from "@/features/dashboard/lib/filter-module-nav-options";
import {
  isMasterModuleNavId,
  moduleNavOptionsFor,
} from "@/features/dashboard/lib/module-nav-options";

export type MainNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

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
 * Overview, CRM, Stock, and the other modules open a flyout with their routes.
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
            {renderModule(item)}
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
      {items.map((item) => renderModule(item))}
      {trailing}
    </SidebarCluster>
  );
}
