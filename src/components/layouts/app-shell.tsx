"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * App shell frame matching V8 dashboard: full-height column with header +
 * sidebar+content row. Background treatments are supplied by the consumer.
 */
export function AppShell({
  header,
  sidebar,
  children,
  background,
  className,
}: {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  children: React.ReactNode;
  background?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-background text-foreground relative flex h-dvh flex-col overflow-hidden",
        "pl-[max(0px,env(safe-area-inset-left))] pr-[max(0px,env(safe-area-inset-right))] pt-[max(0px,env(safe-area-inset-top))]",
        className
      )}
    >
      {background ? (
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
          {background}
        </div>
      ) : null}
      {header}
      <div className="relative z-10 flex min-h-0 flex-1">
        {sidebar}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
