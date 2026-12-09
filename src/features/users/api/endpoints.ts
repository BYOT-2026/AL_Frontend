/** Users HTTP paths — relative to `NEXT_PUBLIC_API_BASE_URL`. */
export const USERS_ENDPOINTS = {
  list: "/api/v1/users",
  create: "/api/v1/users",
  byId: (userId: string) => `/api/v1/users/${encodeURIComponent(userId)}`,
  resetPassword: (userId: string) =>
    `/api/v1/users/${encodeURIComponent(userId)}/reset-password`,
  permissions: (userId: string) =>
    `/api/v1/users/${encodeURIComponent(userId)}/permissions`,
} as const;
