import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import {
  authUserDtoSchema,
  normalizeAuthUser,
  type AuthUser,
} from "@/features/auth/types/auth-user.types";
import { createAppApiClient } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import { setAuthUser } from "@/lib/auth/session";

/**
 * POST /api/v1/auth/refresh — rotate cookies; returns same shape as login.
 */
export async function refreshSession(): Promise<AuthUser | null> {
  try {
    const api = createAppApiClient();
    const { data } = await api.post<unknown>(AUTH_ENDPOINTS.refresh);

    const parsed = authUserDtoSchema.safeParse(data);
    if (!parsed.success) return null;

    const user = normalizeAuthUser(parsed.data);
    setAuthUser(user);
    return user;
  } catch (error) {
    if (isApiError(error) && error.category === "authentication") {
      return null;
    }
    throw error;
  }
}