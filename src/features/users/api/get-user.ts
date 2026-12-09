import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import {
  normalizeUserProfile,
  userProfileDtoSchema,
  type UserProfile,
} from "@/features/users/types/user-profile.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

/**
 * GET /api/v1/users/{user_id} — profile payload for My Profile.
 */
export async function getUserById(userId: string): Promise<UserProfile> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(USERS_ENDPOINTS.byId(userId));

  const parsed = userProfileDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "User profile payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeUserProfile(parsed.data);
}
