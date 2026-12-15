"use client";

import Link from "next/link";
import * as React from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";

export type AppHeaderBreadcrumbSegment = {
  label: string;
  href?: string;
};

export function AppHeaderBreadcrumb({
  segments,
  trailing,
  className,
}: {
  segments: AppHeaderBreadcrumbSegment[];
  trailing?: React.ReactNode;
  className?: string;
}) {
  if (segments.length === 0) {
    return trailing ? (
      <span className={cn("inline-flex items-center gap-2", className)}>
        {trailing}
      </span>
    ) : null;
  }

  const lastIndex = segments.length - 1;

  return (
    <span
      className={cn(
        "inline-flex min-w-0 max-w-full items-center gap-2",
        className
      )}
    >
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="text-foreground min-w-0 flex-nowrap items-baseline gap-0 text-sm font-medium tracking-tight sm:text-lg">
          {segments.map((segment, index) => {
            const isLast = index === lastIndex;
            const href = segment.href;

            return (
              <BreadcrumbItem
                key={`${segment.label}-${index}`}
                className="inline-flex min-w-0 shrink items-baseline"
              >
                {index > 0 ? (
                  <span aria-hidden="true" className="whitespace-pre">
                    {" / "}
                  </span>
                ) : null}
                {!isLast && href ? (
                  <BreadcrumbLink
                    render={<Link href={href} />}
                    className="text-foreground truncate font-medium hover:text-foreground"
                  >
                    {segment.label}
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="text-foreground truncate font-medium">
                    {segment.label}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
      {trailing}
    </span>
  );
}