import type * as React from "react";

import { headerTitleForPathname } from "@/lib/navigation/app-page-registry";

/**
 * Prefer registry path titles (`Configuration / Roles`) in the app header.
 * Keeps custom ReactNode titles (e.g. Profile with status badges).
 */
export function resolveAppHeaderTitle(
  pathname: string,
  chromeTitle: React.ReactNode | undefined
): React.ReactNode | undefined {
  const fromRegistry = headerTitleForPathname(pathname);
  if (!fromRegistry) {
    return chromeTitle;
  }
  if (chromeTitle == null || typeof chromeTitle === "string") {
    return fromRegistry;
  }
  return chromeTitle;
}