import * as React from "react";

import { MOBILE_BOTTOM_NAV_SCROLL_PADDING_CLASS } from "@/components/layouts/mobile-dashboard-nav";
import { cn } from "@/lib/utils";

export function PageContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-page-scroll
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-4 py-4 sm:gap-6 sm:px-6 md:px-8",
        MOBILE_BOTTOM_NAV_SCROLL_PADDING_CLASS,
        className
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-lg font-medium tracking-tight">{title}</h2>
        {description ? (
          <p className="text-muted-foreground text-sm">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <h3 className="text-sm font-medium tracking-tight">{title}</h3>
      {description ? (
        <p className="text-muted-foreground text-xs">{description}</p>
      ) : null}
    </div>
  );
}

export function ContentArea({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-border/60 flex min-h-0 flex-1 flex-col gap-4",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Stack({
  children,
  className,
  gap = "gap-4",
}: {
  children: React.ReactNode;
  className?: string;
  gap?: string;
}) {
  return <div className={cn("flex flex-col", gap, className)}>{children}</div>;
}

export function Grid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {children}
    </div>
  );
}
