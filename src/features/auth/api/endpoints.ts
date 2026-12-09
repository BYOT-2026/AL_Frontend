/** Auth HTTP paths — relative to `NEXT_PUBLIC_API_BASE_URL`. */
export const AUTH_ENDPOINTS = {
  login: "/api/v1/auth/login",
  refresh: "/api/v1/auth/refresh",
  me: "/api/v1/auth/me",
  changePassword: "/api/v1/auth/change-password",
  logout: "/api/v1/auth/logout",
} as const;
