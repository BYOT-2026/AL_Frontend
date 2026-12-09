"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/providers/auth-provider";

/**
 * Redirects to the dashboard when the permission is missing after auth bootstrap.
 * Returns false while bootstrapping or when the user will be redirected — do not render a dedicated “access denied” page.
 */
export function useRequirePermission(permission: string): boolean {
  const router = useRouter();
  const { hasPermission, isBootstrapping } = useAuth();
  const allowed = hasPermission(permission);

  React.useEffect(() => {
    if (isBootstrapping || allowed) return;
    router.replace("/dashboard");
  }, [allowed, isBootstrapping, router]);

  if (isBootstrapping) return false;
  return allowed;
}