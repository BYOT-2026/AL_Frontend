import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Left inset so the “A” in Arkah sits on the AppSidebar (w-16) pill centerline.
 * 2rem rail center − ~0.5ch of the cap letter.
 */
export const BRAND_RAIL_ALIGN_CLASS = "pl-[calc(2rem-0.5ch)]";

/** Mobile-first shell header (~393px iPhone 16); `md:` lays out for tablet/desktop. */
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
        "relative z-20 flex w-full shrink-0 flex-col gap-2 pr-6 pl-4",
        "md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-4",
        "md:pr-8 md:pl-[calc(2rem-0.5ch)]",
        className
      )}
    >
      <div className="flex w-full min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2 md:flex-1 md:gap-6">
        <div className="inline-flex min-h-9 shrink-0 items-center sm:min-h-11 md:min-h-[52px]">
          {brand}
        </div>
        {title ? (
          <>
            <span
              className="bg-border/80 hidden h-5 w-px shrink-0 sm:block md:h-6 md:bg-white/30"
              aria-hidden="true"
            />
            <div className="text-foreground flex w-full min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-medium tracking-tight md:text-lg">
              {title}
            </div>
          </>
        ) : null}
      </div>
      {actions ? (
        <div
          className={cn(
            "flex w-full min-w-0 flex-row flex-wrap items-center justify-end gap-1.5 sm:gap-2",
            "[&_button]:min-h-9 [&_button]:min-w-0 [&_button]:flex-1 [&_button]:px-1.5 [&_button]:text-xs",
            "[&>div]:flex [&>div]:w-full [&>div]:max-w-full [&>div]:min-w-0 [&>div]:flex-wrap [&>div]:items-center [&>div]:justify-end",
            "md:w-auto md:[&_button]:flex-none md:[&_button]:px-3 md:[&_button]:text-sm",
            "md:[&>div]:w-auto"
          )}
        >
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
        "text-foreground text-base leading-none font-bold tracking-normal drop-shadow-[0_2px_8px_rgba(99,102,241,0.12)]",
        "md:text-lg md:tracking-tight lg:text-2xl dark:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]",
        className
      )}
    >
      {children}
    </span>
  );
}
