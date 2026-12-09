import { ROLES_ENDPOINTS } from "@/features/roles/api/endpoints";
import { normalizeRole } from "@/features/roles/types/role-api.types";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import {
  createRoleRequestSchema,
  roleMutationResponseSchema,
  type CreateRoleRequest,
} from "@/features/roles/types/role-mutation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createRole(body: CreateRoleRequest): Promise<RoleApiItem> {
  const payload = createRoleRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(ROLES_ENDPOINTS.create, payload);

  const parsed = roleMutationResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Role was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeRole(parsed.data);
}