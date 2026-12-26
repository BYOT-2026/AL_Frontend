"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/providers/auth-provider";
import type { PermissionKey } from "@/lib/permissions";
import { POST_LOGIN_ROUTE } from "@/lib/routes/master-routes";

/**
 * Page-level gate (especially `*.manage` and `dashboard.view` keys). Redirects
 * to the post-login landing route when the permission is missing after auth
 * bootstrap.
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
    router.replace(POST_LOGIN_ROUTE);
  }, [allowed, isBootstrapping, router]);

  return ready;
}
