import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import { parseAuthUserFromWire } from "@/features/auth/lib/auth-user-from-wire";
import type { AuthUser } from "@/features/auth/types/auth-user.types";
import { createAppApiClient } from "@/lib/api/client";
import { isSigningOut } from "@/lib/auth/sign-out-state";
import { setAuthUser } from "@/lib/auth/session";

/**
 * GET /api/v1/auth/me — current session user (no CSRF).
 */
export async function fetchCurrentUser(): Promise<AuthUser> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(AUTH_ENDPOINTS.me);

  const user = parseAuthUserFromWire(data);
  if (!isSigningOut()) {
    setAuthUser(user);
  }
  return user;
}