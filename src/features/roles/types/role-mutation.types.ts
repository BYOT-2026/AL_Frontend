import { z } from "zod";

import { roleResponseDtoSchema } from "@/features/roles/types/role-api.types";

export const createRoleRequestSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z][a-z0-9_]{1,49}$/),
    name: z.string().trim().min(1).max(100),
    permissions: z.array(z.string().min(1)).default([]),
    superior_roles: z.array(z.string().min(1)).default([]),
    status: z.enum(["active", "disabled"]).optional(),
  })
  .strict();

export type CreateRoleRequest = z.infer<typeof createRoleRequestSchema>;

export const updateRoleRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    permissions: z.array(z.string().min(1)).optional(),
    superior_roles: z.array(z.string().min(1)).optional(),
    status: z.enum(["active", "disabled"]).optional(),
  })
  .strict();

export type UpdateRoleRequest = z.infer<typeof updateRoleRequestSchema>;

export const roleMutationResponseSchema = roleResponseDtoSchema;