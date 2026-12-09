import { z } from "zod";

/**
 * GET /api/v1/users/{user_id} — wire shape (RULES.md → User Profile).
 * Matches OpenAPI `UserResponse`. Do not invent or omit fields.
 */

export const userProfileDtoSchema = z.object({
  id: z.string().min(1),
  company_id: z.string().min(1),
  login: z.string(),
  name: z.string(),
  phone: z.string().nullable(),
  profile_url: z.string().nullable(),
  role: z.string(),
  status: z.string(),
  must_change_password: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserProfileDto = z.infer<typeof userProfileDtoSchema>;

/** App model (camelCase) — derived only from UserProfileDto. */
export type UserProfile = {
  id: string;
  companyId: string;
  login: string;
  name: string;
  phone: string | null;
  profileUrl: string | null;
  role: string;
  status: string;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
};

export function normalizeUserProfile(dto: UserProfileDto): UserProfile {
  return {
    id: dto.id,
    companyId: dto.company_id,
    login: dto.login,
    name: dto.name,
    phone: dto.phone,
    profileUrl: dto.profile_url,
    role: dto.role,
    status: dto.status,
    mustChangePassword: false,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

/**
 * PATCH /api/v1/users/{user_id} JSON body (all fields optional).
 * Profile Save sends `name` + `phone` only for self-service.
 */
export const userProfileUpdateRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    phone: z.string().max(32).nullable().optional(),
    /** JSON data-URL avatar — prefer multipart `profile` file when uploading. */
    profile: z.string().min(1).optional(),
    role: z.string().optional(),
    status: z.enum(["active", "disabled"]).optional(),
    password: z.string().min(1).max(200).optional(),
  })
  .strict();

export type UserProfileUpdateRequest = z.infer<
  typeof userProfileUpdateRequestSchema
>;

/**
 * Split API `name` into first / last for profile form fields.
 * First whitespace-delimited token → first name; remainder → last name.
 */
export function splitPersonName(name: string): {
  firstName: string;
  lastName: string;
} {
  const trimmed = name.trim();
  if (!trimmed) {
    return { firstName: "", lastName: "" };
  }
  const spaceIndex = trimmed.indexOf(" ");
  if (spaceIndex === -1) {
    return { firstName: trimmed, lastName: "" };
  }
  return {
    firstName: trimmed.slice(0, spaceIndex).trim(),
    lastName: trimmed.slice(spaceIndex + 1).trim(),
  };
}

/** Join profile form first / last into API `name`. */
export function joinPersonName(firstName: string, lastName: string): string {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
}
