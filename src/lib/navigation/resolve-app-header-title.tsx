import * as React from "react";

import { AppHeaderBreadcrumb } from "@/components/shared/app-header-breadcrumb";
import { headerBreadcrumbSegmentsForPathname } from "@/lib/navigation/header-breadcrumb-segments";

export type DashboardHeaderChrome = {
  breadcrumbLastLabel?: string;
  title?: React.ReactNode;
  actions?: React.ReactNode;
};

/**
 * App header title: registry breadcrumbs for known routes (clickable, same typography everywhere),
 * with optional ReactNode `title` rendered after the trail (status badges, etc.).
 */
export function resolveAppHeaderTitle(
  pathname: string,
  chrome: DashboardHeaderChrome | undefined
): React.ReactNode | undefined {
  const baseSegments = headerBreadcrumbSegmentsForPathname(pathname);
  const segments =
    baseSegments &&
    chrome?.breadcrumbLastLabel &&
    baseSegments.length > 0
      ? [
          ...baseSegments.slice(0, -1),
          { label: chrome.breadcrumbLastLabel },
        ]
      : baseSegments;
  const trailing =
    chrome?.title != null && typeof chrome.title !== "string"
      ? chrome.title
      : undefined;

  if (segments && segments.length > 0) {
    return <AppHeaderBreadcrumb segments={segments} trailing={trailing} />;
  }

  if (chrome?.title != null) {
    return chrome.title;
  }

  return undefined;
}