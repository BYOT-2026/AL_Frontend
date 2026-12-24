const BASE = "/api/v1/logins" as const;

export const LOGIN_API = {
  list: BASE,
  firstDaily: `${BASE}/first-daily`,
} as const;
