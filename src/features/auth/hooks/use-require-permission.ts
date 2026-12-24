"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/providers/auth-provider";
import type { PermissionKey } from "@/lib/permissions";
import { OVERVIEW_DASHBOARD_ROUTE } from "@/lib/routes/master-routes";

/**
 * Page-level gate (especially `*.manage` keys). Redirects to the dashboard when
 * the permission is missing after auth bootstrap.
 * Returns false while bootstrapping or when the user will be redirected — do not
 * render a dedicated “access denied” page.
 */
export function useRequirePermission(permission: PermissionKey): boolean {
  const router = useRouter();
  const { hasPermission, isBootstrapping } = useAuth();
  const allowed = hasPermission(permission);
  const ready = !isBootstrapping && allowed;

  React.useEffect(() => {
    if (isBootstrapping || allowed) return;
    router.replace(OVERVIEW_DASHBOARD_ROUTE);
  }, [allowed, isBootstrapping, router]);

  return ready;
}
