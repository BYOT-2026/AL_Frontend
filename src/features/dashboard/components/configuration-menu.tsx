"use client";

import * as React from "react";
import { Settings } from "lucide-react";

import {
  sidebarRailIconActiveClass,
  sidebarRailIconClass,
} from "@/components/layouts/app-sidebar";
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
import { CanSee } from "@/components/shared/can-see";
import {
  CONFIGURATION_OPTION_PERMISSIONS,
  CONFIGURATION_OPTIONS,
  type ConfigurationOptionId,
} from "@/features/dashboard/lib/configuration-options";
import { MobileNavMenuSheet } from "@/features/dashboard/components/mobile-nav-menu-sheet";
import {
  glassMenuContentClass,
  glassMenuPillClass,
} from "@/features/dashboard/lib/glass-menu";
import { cn } from "@/lib/utils";

export type ConfigurationMenuProps = {
  className?: string;
  /** Sidebar icon vs bottom-nav tab (icon + label). */
  layout?: "rail" | "bottom-tab";
  /** Highlight the Configuration rail icon (e.g. while menu open). */
  active?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectOption?: (optionId: ConfigurationOptionId) => void;
  menuSide?: "right" | "top";
  menuAlign?: "center" | "end";
  showTooltip?: boolean;
};

/**
 * Sidebar Configuration control — Settings trigger + glass DropdownMenu
 * (same flyout pattern as the avatar account menu).
 */
const MOBILE_TAB_BUTTON_CLASS =
  "text-muted-foreground hover:bg-muted/60 hover:text-foreground flex h-auto min-h-11 min-w-[4.5rem] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium leading-tight";

export function ConfigurationMenu({
  className,
  layout = "rail",
  active = false,
  onOpenChange,
  onSelectOption,
  menuSide = "right",
  menuAlign = "center",
  showTooltip = true,
}: ConfigurationMenuProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleOpenChange = (open: boolean) => {
    setMenuOpen(open);
    onOpenChange?.(open);
  };

  const configTriggerButton = (
    <Button
      type="button"
      variant="ghost"
      size={layout === "bottom-tab" ? "default" : "icon"}
      aria-label="Configuration"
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
      <Settings
        className={cn("shrink-0", layout === "bottom-tab" ? "size-5" : "h-5 w-5")}
        aria-hidden
      />
      {layout === "bottom-tab" ? (
        <span className="max-w-[5rem] truncate text-center">Config</span>
      ) : null}
    </Button>
  );

  if (layout === "bottom-tab") {
    return (
      <MobileNavMenuSheet
        open={menuOpen}
        onOpenChange={handleOpenChange}
        title="Configuration"
        trigger={configTriggerButton}
        items={CONFIGURATION_OPTIONS.map((option) => ({
          id: option.id,
          label: option.label,
          permission: CONFIGURATION_OPTION_PERMISSIONS[option.id],
          onSelect: () => onSelectOption?.(option.id),
        }))}
      />
    );
  }

  const configTrigger = (
    <DropdownMenuTrigger render={configTriggerButton} />
  );

  return (
    <DropdownMenu modal={false} onOpenChange={handleOpenChange}>
      {showTooltip ? (
        <Tooltip disabled={menuOpen}>
          <TooltipTrigger render={configTrigger} />
          <TooltipContent side="right">Configuration</TooltipContent>
        </Tooltip>
      ) : (
        configTrigger
      )}
      <DropdownMenuContent
        side={menuSide}
        align={menuAlign}
        sideOffset={menuSide === "top" ? 10 : 18}
        style={{ backgroundColor: "transparent", boxShadow: "none" }}
        className={glassMenuContentClass}
      >
        <DropdownMenuGroup className="flex flex-col items-start gap-0.5">
          {CONFIGURATION_OPTIONS.map((option) => {
            const permission = CONFIGURATION_OPTION_PERMISSIONS[option.id];
            const item = (
              <DropdownMenuItem
                className={glassMenuPillClass}
                onClick={() => onSelectOption?.(option.id)}
              >
                {option.label}
              </DropdownMenuItem>
            );

            if (!permission) {
              return <React.Fragment key={option.id}>{item}</React.Fragment>;
            }

            return (
              <CanSee key={option.id} permission={permission}>
                {item}
              </CanSee>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
