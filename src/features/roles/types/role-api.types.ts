import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

/**
 * GET /api/v1/roles — wire shapes (RULES.md → List Roles).
 * `id` is a string UUID from the live API (not a numeric id).
 */

const roleStatusSchema = z.enum(["active", "disabled"]);

export const roleResponseDtoSchema = z.object({
  id: apiIdSchema,
  code: z.string().min(1),
  name: z.string().min(1),
  is_system: z.boolean(),
  status: roleStatusSchema,
  permissions: z.array(z.string()),
  superior_roles: z.array(z.string()),
});

export const roleListResponseDtoSchema = z.object({
  items: z.array(roleResponseDtoSchema),
});

export type RoleResponseDto = z.infer<typeof roleResponseDtoSchema>;

export type RoleStatus = z.infer<typeof roleStatusSchema>;

export type RoleApiItem = {
  id: string;
  code: string;
  name: string;
  isSystem: boolean;
  status: RoleStatus;
  permissions: string[];
  superiorRoles: string[];
};

export function normalizeRole(dto: RoleResponseDto): RoleApiItem {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    isSystem: dto.is_system,
    status: dto.status,
    permissions: dto.permissions,
    superiorRoles: dto.superior_roles,
  };
}

/** Parse GET /api/v1/roles 200 JSON. */
export function parseRoleListResponse(data: unknown): RoleApiItem[] {
  const parsed = roleListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw parsed.error;
  }
  return parsed.data.items.map(normalizeRole);
}