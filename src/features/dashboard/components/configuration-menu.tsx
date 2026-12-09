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
import {
  glassMenuContentClass,
  glassMenuPillClass,
} from "@/features/dashboard/lib/glass-menu";
import { cn } from "@/lib/utils";

export type ConfigurationMenuProps = {
  className?: string;
  /** Highlight the Configuration rail icon (e.g. while menu open). */
  active?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectOption?: (optionId: ConfigurationOptionId) => void;
};

/**
 * Sidebar Configuration control — Settings trigger + glass DropdownMenu
 * (same flyout pattern as the avatar account menu).
 */
export function ConfigurationMenu({
  className,
  active = false,
  onOpenChange,
  onSelectOption,
}: ConfigurationMenuProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleOpenChange = (open: boolean) => {
    setMenuOpen(open);
    onOpenChange?.(open);
  };

  return (
    <DropdownMenu modal={false} onOpenChange={handleOpenChange}>
      <Tooltip disabled={menuOpen}>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Configuration"
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    sidebarRailIconClass,
                    active && sidebarRailIconActiveClass,
                    className
                  )}
                >
                  <Settings className="h-5 w-5" aria-hidden />
                </Button>
              }
            />
          }
        />
        <TooltipContent side="right">Configuration</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        side="right"
        align="center"
        sideOffset={18}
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
