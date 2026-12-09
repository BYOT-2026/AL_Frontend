import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import {
  normalizeUserProfile,
  userProfileDtoSchema,
  userProfileUpdateRequestSchema,
  type UserProfile,
  type UserProfileUpdateRequest,
} from "@/features/users/types/user-profile.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

/**
 * PATCH /api/v1/users/{user_id} — CSRF required.
 * Self may update name / phone (and password elsewhere); role/status need manage.
 */
export async function updateUserById(
  userId: string,
  patch: UserProfileUpdateRequest
): Promise<UserProfile> {
  const body = userProfileUpdateRequestSchema.parse(patch);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(USERS_ENDPOINTS.byId(userId), body);

  const parsed = userProfileDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "User update succeeded but the payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeUserProfile(parsed.data);
}
