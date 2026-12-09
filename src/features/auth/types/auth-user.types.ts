import { z } from "zod";

/**
 * Auth user types — single source of truth for POST /api/v1/auth/login.
 * Keep DTO fields in strict lockstep with the backend JSON (RULES.md → Auth Contracts).
 * Do not add, rename, or omit fields here without updating RULES.md and the API consumer.
 */

/** Wire / API shape (snake_case) — must match login 200 body exactly. */
export const authUserDtoSchema = z.object({
  id: z.string().min(1),
  company_id: z.string().min(1),
  login: z.string(),
  name: z.string(),
  phone: z.string().nullable(),
  profile_url: z.string().nullable(),
  role: z.string(),
  status: z.string(),
  must_change_password: z.boolean(),
  permissions: z.array(z.string()),
});

export type AuthUserDto = z.infer<typeof authUserDtoSchema>;

/** App model (camelCase) — derived only from AuthUserDto; no extra fields. */
export type AuthUser = {
  id: string;
  companyId: string;
  login: string;
  name: string;
  phone: string | null;
  profileUrl: string | null;
  role: string;
  status: string;
  mustChangePassword: boolean;
  permissions: string[];
};

/** Strict DTO → app mapping. Every DTO key must appear here. */
export function normalizeAuthUser(dto: AuthUserDto): AuthUser {
  return {
    id: dto.id,
    companyId: dto.company_id,
    login: dto.login,
    name: dto.name,
    phone: dto.phone,
    profileUrl: dto.profile_url,
    role: dto.role,
    status: dto.status,
    mustChangePassword: dto.must_change_password,
    permissions: dto.permissions,
  };
}

/** UI form values — label stays "Username"; API field is `login`. */
export const loginFormCredentialsSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export type LoginFormCredentials = z.infer<typeof loginFormCredentialsSchema>;

/** Body for POST /api/v1/auth/login */
export const loginRequestSchema = z.object({
  login: z.string().trim().min(1),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export function toLoginRequestBody(
  credentials: LoginFormCredentials
): LoginRequest {
  return loginRequestSchema.parse({
    login: credentials.username,
    password: credentials.password,
  });
}

/** @deprecated Use authUserDtoSchema */
export const authUserSchema = authUserDtoSchema;
