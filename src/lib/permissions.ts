/**
 * Permission keys returned by the backend on the auth user — compile-time list only.
 * UI visibility; backend enforces every API call.
 */
export const PERMISSION_KEYS = [
  "users.manage",
  "roles.manage",
  "quotation.create",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export function isPermissionKey(value: string): value is PermissionKey {
  return (PERMISSION_KEYS as readonly string[]).includes(value);
}