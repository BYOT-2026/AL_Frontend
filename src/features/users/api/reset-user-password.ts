import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import { createAppApiClient } from "@/lib/api/client";

export async function resetUserPassword(
  userId: string,
  temporaryPassword: string
): Promise<void> {
  const api = createAppApiClient();
  await api.post<undefined>(USERS_ENDPOINTS.resetPassword(userId), {
    temporary_password: temporaryPassword,
  });
}