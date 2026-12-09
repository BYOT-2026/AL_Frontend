/** Roles HTTP paths — relative to `NEXT_PUBLIC_API_BASE_URL`. */
export const ROLES_ENDPOINTS = {
  list: "/api/v1/roles",
  create: "/api/v1/roles",
  byId: (roleId: string) => `/api/v1/roles/${encodeURIComponent(roleId)}`,
  permissions: (roleId: string) =>
    `/api/v1/roles/${encodeURIComponent(roleId)}/permissions`,
} as const;