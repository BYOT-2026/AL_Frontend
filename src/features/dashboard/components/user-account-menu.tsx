"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  glassMenuContentClass,
  glassMenuPillClass,
} from "@/features/dashboard/lib/glass-menu";
import {
  avatarEmptyClassName,
  avatarHoverLabel,
  resolveAvatarInitials,
} from "@/features/profile/lib/avatar-display";
import { applyDocumentTheme } from "@/lib/theme/apply-document-theme";
import { cn } from "@/lib/utils";

export type UserAccountMenuProps = {
  /** Account username — shown in tooltip when names are unset. */
  username?: string;
  firstName?: string;
  lastName?: string;
  /** Optional uploaded avatar; empty state uses theme fill. */
  avatarUrl?: string | null;
  /** Override initials; defaults from first/last name. */
  initials?: string;
  className?: string;
  /** Fires when the account menu opens or closes (for layout shift). */
  onOpenChange?: (open: boolean) => void;
  onProfile?: () => void;
  onSignOut?: () => void;
};

/**
 * Sidebar footer account control — Avatar trigger + DropdownMenu
 * (Profile, Theme, Sign out) as glassmorphism pills scoped to each label.
 */
export function UserAccountMenu({
  username = "demo",
  firstName = "",
  lastName = "",
  avatarUrl = null,
  initials: initialsProp,
  className,
  onOpenChange,
  onProfile,
  onSignOut,
}: UserAccountMenuProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [themeMounted, setThemeMounted] = React.useState(false);
  const [isDarkTheme, setIsDarkTheme] = React.useState(true);
  const initials =
    initialsProp ?? resolveAvatarInitials(username, firstName, lastName);
  const hoverLabel = avatarHoverLabel(username, firstName, lastName);

  React.useEffect(() => {
    const rootIsDark =
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark");
    const dark =
      resolvedTheme === "dark" ||
      (resolvedTheme === "light" ? false : rootIsDark);
    setIsDarkTheme(dark);
    setThemeMounted(true);
  }, [resolvedTheme]);

  /**
   * Theme menu: Brand Identity light (spotlight bg via ThemeBackground) when
   * dark; return to dark LightRays when already light.
   */
  const [menuOpen, setMenuOpen] = React.useState(false);

  const applyThemeFromMenu = () => {
    const next = isDarkTheme ? "light" : "dark";
    setIsDarkTheme(next === "dark");
    applyDocumentTheme(next, setTheme);
  };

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
                  aria-label={
                    hoverLabel
                      ? `Account menu for ${hoverLabel}`
                      : "Account menu"
                  }
                  className={cn(
                    "size-9 shrink-0 rounded-full p-0 hover:bg-transparent",
                    className
                  )}
                >
                  <Avatar
                    className={cn(
                      "size-9 overflow-hidden after:border-white/40 dark:after:border-white/30",
                      !avatarUrl && avatarEmptyClassName
                    )}
                  >
                    {avatarUrl ? (
                      <AvatarImage src={avatarUrl} alt={hoverLabel} />
                    ) : null}
                    <AvatarFallback
                      className={cn(
                        "text-xs font-semibold tracking-wide",
                        avatarEmptyClassName
                      )}
                    >
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              }
            />
          }
        />
        <TooltipContent side="right">{hoverLabel}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        side="right"
        align="center"
        sideOffset={10}
        style={{ backgroundColor: "transparent", boxShadow: "none" }}
        className={glassMenuContentClass}
      >
        <DropdownMenuGroup className="flex flex-col items-start gap-0.5">
          <DropdownMenuItem
            onClick={onProfile}
            className={glassMenuPillClass}
          >
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={applyThemeFromMenu}
            className={glassMenuPillClass}
          >
            Theme
            {themeMounted && !isDarkTheme ? (
              <Sun className="size-3.5" aria-hidden data-theme-icon="light" />
            ) : (
              <Moon className="size-3.5" aria-hidden data-theme-icon="dark" />
            )}
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={onSignOut}
            className={cn(
              glassMenuPillClass,
              "text-destructive focus:text-destructive data-highlighted:text-destructive"
            )}
          >
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
