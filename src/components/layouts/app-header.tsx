import * as React from "react";

import { cn } from "@/lib/utils";

/** V8 header chrome: px-6 sm:px-8, brand cluster gap-6, min-h brand area. */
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
        "relative z-20 flex shrink-0 items-center justify-between gap-4 px-6 sm:px-8",
        className
      )}
    >
      <div className="flex items-center gap-6">
        <div className="inline-flex min-h-11 shrink-0 items-center pr-3 sm:-ml-2 sm:min-h-[52px]">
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
