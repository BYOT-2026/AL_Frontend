export const SETTING_ENDPOINTS = {
  list: "/api/v1/settings",
  byId: (settingId: string) =>
    `/api/v1/settings/${encodeURIComponent(settingId)}`,
} as const;