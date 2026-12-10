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
  const wireBody: Record<string, unknown> = {
    code: payload.code,
    name: payload.name,
    permissions: payload.permissions,
  };
  if (payload.superior_roles.length > 0) {
    wireBody.superior_roles = payload.superior_roles;
  }
  if (payload.status !== undefined) {
    wireBody.status = payload.status;
  }

  const api = createAppApiClient();
  const { data } = await api.request<unknown>({
    method: "POST",
    path: ROLES_ENDPOINTS.create,
    body: wireBody,
    headers: { "Content-Type": "application/json;charset=UTF-8" },
  });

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