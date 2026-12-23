"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import {
  sidebarRailIconActiveClass,
  sidebarRailIconClass,
} from "@/components/layouts/app-sidebar";
import { CanSee } from "@/components/shared/can-see";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MobileNavMenuSheet } from "@/features/dashboard/components/mobile-nav-menu-sheet";
import type { ModuleNavOption } from "@/features/dashboard/lib/module-nav-options";
import {
  glassMenuContentClass,
  glassMenuPillClass,
} from "@/features/dashboard/lib/glass-menu";
import { cn } from "@/lib/utils";

export type ModuleNavMenuProps = {
  className?: string;
  moduleId: string;
  label: string;
  icon: LucideIcon;
  options: ModuleNavOption[];
  layout?: "rail" | "bottom-tab";
  active?: boolean;
  onOpenChange?: (open: boolean) => void;
  onNavigate?: (href: string) => void;
  menuSide?: "right" | "top";
  menuAlign?: "center" | "end";
  showTooltip?: boolean;
};

const MOBILE_TAB_BUTTON_CLASS =
  "text-muted-foreground hover:bg-muted/60 hover:text-foreground flex h-auto min-h-11 min-w-[4.5rem] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium leading-tight";

/**
 * Main-rail module control — icon trigger + glass flyout (same pattern as Configuration).
 */
export function ModuleNavMenu({
  className,
  label,
  icon: Icon,
  options,
  layout = "rail",
  active = false,
  onOpenChange,
  onNavigate,
  menuSide = "right",
  menuAlign = "center",
  showTooltip = true,
}: ModuleNavMenuProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleOpenChange = (open: boolean) => {
    setMenuOpen(open);
    onOpenChange?.(open);
  };

  const triggerButton = (
    <Button
      type="button"
      variant="ghost"
      size={layout === "bottom-tab" ? "default" : "icon"}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        layout === "rail" && sidebarRailIconClass,
        layout === "rail" && active && sidebarRailIconActiveClass,
        layout === "bottom-tab" && MOBILE_TAB_BUTTON_CLASS,
        layout === "bottom-tab" &&
          active &&
          "bg-muted/80 text-foreground font-semibold",
        className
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
        <span className="max-w-[5rem] truncate text-center">{label}</span>
      ) : null}
    </Button>
  );

  if (layout === "bottom-tab") {
    return (
      <MobileNavMenuSheet
        open={menuOpen}
        onOpenChange={handleOpenChange}
        title={label}
        trigger={triggerButton}
        items={options.map((option) => ({
          id: option.id,
          label: option.label,
          permission: option.permission,
          onSelect: () => onNavigate?.(option.href),
        }))}
      />
    );
  }

  const trigger = <DropdownMenuTrigger render={triggerButton} />;

  return (
    <DropdownMenu modal={false} onOpenChange={handleOpenChange}>
      {layout === "rail" ? (
        <Tooltip disabled={menuOpen || !showTooltip}>
          <TooltipTrigger render={trigger} />
          <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <DropdownMenuContent
        side={menuSide}
        align={menuAlign}
        sideOffset={menuSide === "top" ? 10 : 18}
        style={{ backgroundColor: "transparent", boxShadow: "none" }}
        className={glassMenuContentClass}
      >
        <DropdownMenuGroup className="flex flex-col items-start gap-0.5">
          {options.map((option) => {
            const item = (
              <DropdownMenuItem
                className={glassMenuPillClass}
                onClick={() => onNavigate?.(option.href)}
              >
                {option.label}
              </DropdownMenuItem>
            );

            if (!option.permission) {
              return <React.Fragment key={option.id}>{item}</React.Fragment>;
            }

            return (
              <CanSee key={option.id} permission={option.permission}>
                {item}
              </CanSee>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
