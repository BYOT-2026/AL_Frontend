export const REFERENCE_API = {
  quickLinks: (referenceId: string) =>
    `/api/v1/by-reference/${encodeURIComponent(referenceId)}/quick-links`,
} as const;