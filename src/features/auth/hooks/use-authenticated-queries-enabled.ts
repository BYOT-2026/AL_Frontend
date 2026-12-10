"use client";

import { useAuth } from "@/features/auth/providers/auth-provider";
import { useIsSigningOut } from "@/features/auth/hooks/use-is-signing-out";

/**
 * Gate for TanStack Query hooks that call authenticated IAM/catalogue APIs.
 * Off while bootstrapping, signed out, or during intentional logout.
 */
export function useAuthenticatedQueriesEnabled(allowed = true): boolean {
  const { user, isBootstrapping } = useAuth();
  const signingOut = useIsSigningOut();
  return (
    allowed && !isBootstrapping && Boolean(user) && !signingOut
  );
}