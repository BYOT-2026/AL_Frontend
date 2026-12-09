import * as React from "react";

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
        "relative z-20 flex shrink-0 items-center justify-between gap-4 pr-6 sm:pr-8",
        BRAND_RAIL_ALIGN_CLASS,
        className
      )}
    >
      <div className="flex items-center gap-6">
        <div className="inline-flex min-h-11 shrink-0 items-center sm:min-h-[52px]">
          {brand}
        </div>
        {title ? (
          <>
            <span className="h-6 w-px bg-white/30" aria-hidden="true" />
            <div className="text-foreground/90 text-lg font-medium tracking-tight">
              {title}
            </div>
          </>
        ) : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-2">{actions}</div>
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
        "text-foreground text-2xl font-bold tracking-tight drop-shadow-[0_2px_8px_rgba(99,102,241,0.12)] dark:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]",
        className
      )}
    >
      {children}
    </span>
  );
}
