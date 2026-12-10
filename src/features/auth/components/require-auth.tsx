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

  React.useEffect(() => {
    if (isBootstrapping) return;
    if (!user) {
      router.replace("/login");
    }
  }, [isBootstrapping, router, user]);

  return <>{children}</>;
}