import type { QueryClient } from "@tanstack/react-query";

import { logout } from "@/features/auth/api/logout";
import { beginSignOut } from "@/lib/auth/sign-out-state";
import { clearCsrfMirror } from "@/lib/auth/csrf";
import { clearAuthSession } from "@/lib/auth/session";
import { clearAuthenticatedQueryCache } from "@/lib/query/query-client";

/**
 * End the client session: server logout (best effort), local snapshot, query cache.
 */
export async function signOut(queryClient?: QueryClient): Promise<void> {
  beginSignOut();

  if (queryClient) {
    await queryClient.cancelQueries();
  }

  try {
    await logout();
  } catch {
    // Clear local state even when cookies are already gone or the network fails.
  }
  clearAuthSession();
  clearCsrfMirror();
  if (queryClient) {
    clearAuthenticatedQueryCache(queryClient);
  }
}