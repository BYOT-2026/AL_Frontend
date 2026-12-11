"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/providers/auth-provider";

/**
 * Client guard for `(app)` routes — cookie session via `/auth/me` bootstrap.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isBootstrapping } = useAuth();
  const redirectToLoginRef = React.useRef(false);

  React.useEffect(() => {
    if (isBootstrapping) return;
    if (user) {
      redirectToLoginRef.current = false;
      return;
    }
    if (redirectToLoginRef.current) return;
    redirectToLoginRef.current = true;
    router.replace("/login");
  }, [isBootstrapping, router, user]);

  if (isBootstrapping || !user) {
    return null;
  }

  return <>{children}</>;
}