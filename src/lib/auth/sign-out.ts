import type { QueryClient } from "@tanstack/react-query";

import { logout } from "@/features/auth/api/logout";
import { beginSignOut, endSignOut } from "@/lib/auth/sign-out-state";
import { clearCsrfMirror, getCsrfToken, syncCsrfFromDocumentCookie } from "@/lib/auth/csrf";
import { clearAuthSession, getAuthUser } from "@/lib/auth/session";
import { clearAuthenticatedQueryCache } from "@/lib/query/query-client";

let signOutInFlight: Promise<void> | null = null;

/**
 * End the client session: server logout (best effort), local snapshot, query cache.
 * Concurrent calls share one in-flight cleanup (avoids duplicate POST /logout).
 */
export function signOut(queryClient?: QueryClient): Promise<void> {
  if (signOutInFlight) {
    return signOutInFlight;
  }

  signOutInFlight = runSignOut(queryClient).finally(() => {
    signOutInFlight = null;
  });

  return signOutInFlight;
}

async function runSignOut(queryClient?: QueryClient): Promise<void> {
  beginSignOut();

  try {
    if (queryClient) {
      await queryClient.cancelQueries();
    }
  } catch {
    // Still clear local session when query cancellation fails.
  }

  syncCsrfFromDocumentCookie();
  const canRevokeServerSession =
    Boolean(getAuthUser()) || Boolean(getCsrfToken());

  if (canRevokeServerSession) {
    try {
      await logout();
    } catch {
      // Clear local state even when cookies are already gone or the network fails.
    }
  }

  clearAuthSession();
  clearCsrfMirror();
  if (queryClient) {
    clearAuthenticatedQueryCache(queryClient);
  }

  endSignOut();
}