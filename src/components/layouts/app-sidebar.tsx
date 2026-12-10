import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Ghost icon inside SidebarCluster — frosted hover/active, not solid muted discs
 * (ghost `hover:bg-muted` reads as white circles on the light spotlight).
 */
export const sidebarRailIconClass =
  "rounded-full border border-transparent text-foreground/90 hover:border-border/60 hover:bg-background/45 hover:text-foreground hover:backdrop-blur-md dark:text-white/90 dark:hover:border-white/20 dark:hover:bg-white/15 dark:hover:text-white";

export const sidebarRailIconActiveClass =
  "border-border/60 bg-background/55 text-foreground backdrop-blur-md hover:bg-background/65 dark:border-white/20 dark:bg-white/15 dark:text-white dark:hover:bg-white/20";

/**
 * Inset for main content while a rail flyout (configuration / account) is open.
 * Desktop only — mobile uses full width + bottom nav.
 */
export const RAIL_FLYOUT_MAIN_INSET_OPEN_CLASS = "md:ml-14 lg:ml-24";

export const SIDEBAR_DESKTOP_VISIBLE_CLASS = "hidden md:flex";

/** V8 rail: w-16, pt-6, gap-6 vertical clusters; optional footer pinned to bottom. */
export function AppSidebar({
  children,
  footer,
  className,
}: {
  children: React.ReactNode;
  /** Pinned to the bottom of the rail (e.g. user Avatar). */
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "relative z-20 flex h-full w-16 shrink-0 flex-col items-center pt-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]",
        className
      )}
    >
      <div className="flex flex-col items-center gap-6">{children}</div>
      {footer ? (
        <div className="mt-auto flex flex-col items-center">{footer}</div>
      ) : null}
    </aside>
  );
}

export function SidebarCluster({
  children,
  className,
  "aria-label": ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <div
      role={ariaLabel ? "navigation" : undefined}
      aria-label={ariaLabel}
      className={cn(
        "border-border/60 bg-background/35 flex flex-col items-center gap-1.5 rounded-full border p-1.5 backdrop-blur-md",
        className
      )}
    >
      {children}
    </div>
  );
}
