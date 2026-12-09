import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import {
  authUserDtoSchema,
  normalizeAuthUser,
  type AuthUser,
} from "@/features/auth/types/auth-user.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { setAuthUser } from "@/lib/auth/session";

/**
 * POST /api/v1/auth/change-password with `{ new_password }`.
 * Returns updated MeResponse and refreshes the stored auth user.
 */
export async function changePassword(newPassword: string): Promise<AuthUser> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(AUTH_ENDPOINTS.changePassword, {
    new_password: newPassword,
  });

  const parsed = authUserDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Password changed but the user payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const user = normalizeAuthUser(parsed.data);
  setAuthUser(user);
  return user;
}
