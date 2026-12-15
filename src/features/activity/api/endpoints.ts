export const ACTIVITY_API = {
  list: "/api/v1/activities",
  create: "/api/v1/activities",
  byId: (activityId: string) =>
    `/api/v1/activities/${encodeURIComponent(activityId)}`,
} as const;