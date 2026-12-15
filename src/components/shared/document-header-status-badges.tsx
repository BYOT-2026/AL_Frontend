import * as React from "react";

import { cn } from "@/lib/utils";

/** Workflow + save state badges beside app header breadcrumbs — stay on one row on mobile. */
export const DOCUMENT_HEADER_STATUS_BADGES_CLASS =
  "inline-flex max-w-full shrink-0 flex-nowrap items-center gap-2";

export function DocumentHeaderStatusBadges({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn(DOCUMENT_HEADER_STATUS_BADGES_CLASS, className)}>
      {children}
    </span>
  );
}