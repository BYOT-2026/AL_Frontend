/** Users HTTP paths — relative to `NEXT_PUBLIC_API_BASE_URL`. */
export const USERS_ENDPOINTS = {
  byId: (userId: string) => `/api/v1/users/${encodeURIComponent(userId)}`,
} as const;
