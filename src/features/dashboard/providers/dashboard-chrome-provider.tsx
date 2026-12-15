"use client";

import * as React from "react";

export type DashboardChrome = {
  /** Replaces the last breadcrumb segment label (e.g. GRN number on detail). */
  breadcrumbLastLabel?: string;
  /** Rendered after the registry breadcrumb trail (e.g. save status badges). */
  title?: React.ReactNode;
  actions?: React.ReactNode;
};

type DashboardChromeContextValue = {
  chrome: DashboardChrome;
  setChrome: (chrome: DashboardChrome) => void;
};

const DashboardChromeContext =
  React.createContext<DashboardChromeContextValue | null>(null);

export function DashboardChromeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [chrome, setChromeState] = React.useState<DashboardChrome>({});
  const setChrome = React.useCallback((next: DashboardChrome) => {
    setChromeState((prev) => {
      if (
        prev.title === next.title &&
        prev.actions === next.actions &&
        prev.breadcrumbLastLabel === next.breadcrumbLastLabel
      ) {
        return prev;
      }
      return next;
    });
  }, []);
  const value = React.useMemo(
    () => ({ chrome, setChrome }),
    [chrome, setChrome]
  );

  return (
    <DashboardChromeContext.Provider value={value}>
      {children}
    </DashboardChromeContext.Provider>
  );
}

function useDashboardChromeContext() {
  const ctx = React.useContext(DashboardChromeContext);
  if (!ctx) {
    throw new Error(
      "DashboardChrome must be used within DashboardChromeProvider"
    );
  }
  return ctx;
}

export function useDashboardChromeState() {
  return useDashboardChromeContext().chrome;
}

/**
 * Syncs page title / header actions into the persistent app shell.
 * Render once per page so the rail chrome stays mounted across routes.
 * Memoize `actions` in the page when they depend on state.
 */
export function DashboardChrome({
  title,
  actions,
  breadcrumbLastLabel,
}: DashboardChrome) {
  const { setChrome } = useDashboardChromeContext();

  React.useLayoutEffect(() => {
    setChrome({ title, actions, breadcrumbLastLabel });
  }, [title, actions, breadcrumbLastLabel, setChrome]);

  return null;
}
