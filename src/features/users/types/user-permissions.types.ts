import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const userPermissionsDtoSchema = z.object({
  user_id: apiIdSchema,
  role: z.string(),
  grants: z.array(z.string()),
  revokes: z.array(z.string()),
  effective: z.array(z.string()),
});

export const userPermissionsUpdateSchema = z
  .object({
    grants: z.array(z.string()),
    revokes: z.array(z.string()),
  })
  .strict();

export type UserPermissions = {
  userId: string;
  role: string;
  grants: string[];
  revokes: string[];
  effective: string[];
};

export function normalizeUserPermissions(
  dto: z.infer<typeof userPermissionsDtoSchema>
): UserPermissions {
  return {
    userId: String(dto.user_id),
    role: dto.role,
    grants: dto.grants,
    revokes: dto.revokes,
    effective: dto.effective,
  };
}