"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SidebarCluster } from "@/components/layouts/app-sidebar";
import { cn } from "@/lib/utils";

export type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

/** Configurable icon rail — no hardcoded ERP routes. */
export function NavigationMenu({
  items,
  activeId,
  onSelect,
  className,
}: {
  items: NavItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}) {
  return (
    <SidebarCluster aria-label="Main navigation" className={className}>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeId === item.id;
        return (
          <Tooltip key={item.id}>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => onSelect?.(item.id)}
                  className={cn(
                    "rounded-full",
                    isActive
                      ? "bg-foreground/10 text-foreground dark:bg-white/15 dark:text-white"
                      : "text-foreground/90 dark:text-white/90"
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </Button>
              }
            />
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        );
      })}
    </SidebarCluster>
  );
}
