import * as React from "react";

import { cn } from "@/lib/utils";

/** V8 rail: w-16, pt-6, gap-6 vertical clusters. */
export function AppSidebar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "relative z-20 flex w-16 shrink-0 flex-col items-center pt-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]",
        className
      )}
    >
      <div className="flex flex-col items-center gap-6">{children}</div>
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
