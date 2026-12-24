"use client";

import Link from "next/link";
import * as React from "react";

import { DOCUMENT_HEADER_STATUS_BADGES_CLASS } from "@/components/shared/document-header-status-badges";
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
      <span className={cn(DOCUMENT_HEADER_STATUS_BADGES_CLASS, className)}>
        {trailing}
      </span>
    ) : null;
  }

  const lastIndex = segments.length - 1;

  return (
    <span
      className={cn(
        "flex max-w-full min-w-0 flex-col items-start gap-y-1.5 md:flex-row md:flex-wrap md:items-center md:gap-x-2",
        className
      )}
    >
      <div className="w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] md:w-auto">
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="text-foreground w-max max-w-none flex-nowrap items-baseline gap-0 text-sm font-medium tracking-tight sm:text-base md:text-lg">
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
                      className="text-foreground hover:text-foreground truncate font-medium"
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
      </div>
      {trailing ? (
        <span className={DOCUMENT_HEADER_STATUS_BADGES_CLASS}>{trailing}</span>
      ) : null}
    </span>
  );
}
