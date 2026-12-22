export const REFERENCE_API = {
  quickLinks: (referenceId: string) =>
    `/api/v1/references/${encodeURIComponent(referenceId)}/quick-links`,
} as const;
