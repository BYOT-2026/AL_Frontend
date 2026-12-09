import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import { buildUserWriteFormData } from "@/features/users/lib/user-multipart";
import {
  createUserResponseSchema,
  createUserRequestSchema,
  type CreateUserRequest,
} from "@/features/users/types/create-user.types";
import {
  normalizeUserProfile,
  type UserProfile,
} from "@/features/users/types/user-profile.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

/**
 * POST /api/v1/users — JSON or multipart when `profileFile` is set.
 */
export async function createUser(
  body: CreateUserRequest,
  profileFile?: File | null
): Promise<UserProfile> {
  const payload = createUserRequestSchema.parse(body);
  const api = createAppApiClient();

  const { data } = profileFile
    ? await api.post<unknown>(
        USERS_ENDPOINTS.create,
        buildUserWriteFormData(
          {
            login: payload.login,
            name: payload.name,
            phone: payload.phone ?? "",
            role: payload.role,
            password: payload.password,
          },
          profileFile
        )
      )
    : await api.post<unknown>(USERS_ENDPOINTS.create, payload);

  const parsed = createUserResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "User was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeUserProfile(parsed.data);
}