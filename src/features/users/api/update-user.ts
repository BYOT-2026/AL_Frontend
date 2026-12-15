import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import { buildUserWriteFormData } from "@/features/users/lib/user-multipart";
import {
  normalizeUserProfile,
  userProfileDtoSchema,
  userProfileUpdateRequestSchema,
  type UserProfile,
  type UserProfileUpdateRequest,
} from "@/features/users/types/user-profile.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

function patchToFormFields(
  patch: UserProfileUpdateRequest
): Record<string, string | null | undefined> {
  const fields: Record<string, string | null | undefined> = {};
  if (patch.name !== undefined) fields.name = patch.name;
  if (patch.phone !== undefined) fields.phone = patch.phone;
  if (patch.role !== undefined) fields.role = patch.role;
  if (patch.status !== undefined) fields.status = patch.status;
  if (patch.password !== undefined) fields.password = patch.password;
  return fields;
}

/**
 * PATCH /api/v1/users/{user_id} — JSON for text fields; multipart when `profileFile`
 * is set (`profile` file part per backend API).
 */
export async function updateUserById(
  userId: string,
  patch: UserProfileUpdateRequest,
  profileFile?: File | null
): Promise<UserProfile> {
  const body = userProfileUpdateRequestSchema.parse(patch);
  const api = createAppApiClient();

  const { data } = profileFile
    ? await api.patch<unknown>(
        USERS_ENDPOINTS.byId(userId),
        buildUserWriteFormData(patchToFormFields(body), profileFile)
      )
    : await api.patch<unknown>(USERS_ENDPOINTS.byId(userId), body);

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