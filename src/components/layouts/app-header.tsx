import * as React from "react";

import { ArkahBrandMark } from "@/components/branding/arkah-brand-mark";
import { cn } from "@/lib/utils";

/**
 * Left inset so the “A” in Arkah sits on the AppSidebar (w-16) pill centerline.
 * 2rem rail center − ~0.5ch of the cap letter.
 */
export const BRAND_RAIL_ALIGN_CLASS = "pl-[calc(2rem-0.5ch)]";

/** V8 header chrome: brand aligned to sidebar rail, gap-6, min-h brand area. */
export function AppHeader({
  brand,
  title,
  actions,
  className,
}: {
  brand: React.ReactNode;
  title?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 px-4 sm:gap-4 sm:pr-8",
        "md:pl-[calc(2rem-0.5ch)] md:pr-8",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-6">
        <div className="inline-flex min-h-11 shrink-0 items-center sm:min-h-[52px]">
          {brand}
        </div>
        {title ? (
          <>
            <span
              className="bg-border/80 h-5 w-px shrink-0 sm:h-6 sm:bg-white/30"
              aria-hidden="true"
            />
            <div className="text-foreground/90 min-w-0 flex-1 truncate text-sm font-medium tracking-tight sm:text-lg">
              {title}
            </div>
          </>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  );
}

export function AppWordmark({
  children = "Arkah Lighting",
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-foreground text-lg font-bold tracking-tight drop-shadow-[0_2px_8px_rgba(99,102,241,0.12)] sm:text-2xl dark:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]",
        className
      )}
    >
      {children}
    </span>
  );
}

/** SVG mark + text wordmark for AppHeader / login chrome. */
export function AppBrandLockup({
  children,
  className,
  wordmarkClassName,
}: {
  children?: React.ReactNode;
  className?: string;
  wordmarkClassName?: string;
}) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <ArkahBrandMark title="" />
      <AppWordmark className={wordmarkClassName}>
        {children ?? "Arkah Lighting"}
      </AppWordmark>
    </span>
  );
}