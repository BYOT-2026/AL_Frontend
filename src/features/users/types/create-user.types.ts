import { z } from "zod";

import type { NewUserFormValues } from "@/features/users/lib/new-user-schema";
import {
  joinPersonName,
  userProfileDtoSchema,
} from "@/features/users/types/user-profile.types";

/**
 * POST /api/v1/users — wire body (RULES.md → Create User).
 * UI labels: Username → `login`; Role selector → `role` (role code).
 */
export const createUserRequestSchema = z
  .object({
    login: z.string().trim().min(1).max(100),
    name: z.string().trim().min(1).max(200),
    phone: z.string().max(32).nullable(),
    role: z.string().trim().min(1),
    password: z.string().min(1).max(200),
  })
  .strict();

export type CreateUserRequest = z.infer<typeof createUserRequestSchema>;

/** 201 body — OpenAPI `UserResponse`. */
export const createUserResponseSchema = userProfileDtoSchema;

export function toCreateUserRequest(
  values: NewUserFormValues
): CreateUserRequest {
  return createUserRequestSchema.parse({
    login: values.username,
    name: joinPersonName(values.firstName, values.lastName),
    phone: values.mobile.trim() === "" ? null : values.mobile.trim(),
    role: values.role,
    password: values.password,
  });
}