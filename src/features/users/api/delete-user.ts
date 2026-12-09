import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import { createAppApiClient } from "@/lib/api/client";

export async function deleteUserById(
  userId: string,
  soft = true
): Promise<void> {
  const api = createAppApiClient();
  await api.delete<undefined>(USERS_ENDPOINTS.byId(userId), {
    query: { soft: soft ? "true" : "false" },
  });
}