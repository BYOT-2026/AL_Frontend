import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import { parseAuthUserFromWire } from "@/features/auth/lib/auth-user-from-wire";
import type { AuthUser } from "@/features/auth/types/auth-user.types";
import { createAuthTransportApiClient } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import { syncCsrfFromDocumentCookie } from "@/lib/auth/csrf";
import { isSigningOut } from "@/lib/auth/sign-out-state";
import { setAuthUser } from "@/lib/auth/session";

/**
 * POST /api/v1/auth/refresh — rotate cookies; returns same shape as login.
 */
export async function refreshSession(): Promise<AuthUser | null> {
  try {
    const api = createAuthTransportApiClient();
    const { data } = await api.post<unknown>(AUTH_ENDPOINTS.refresh);

    let user: AuthUser;
    try {
      user = parseAuthUserFromWire(data);
    } catch {
      return null;
    }
    if (!isSigningOut()) {
      setAuthUser(user);
    }
    syncCsrfFromDocumentCookie();
    return user;
  } catch (error) {
    if (isApiError(error) && error.category === "authentication") {
      return null;
    }
    throw error;
  }
}