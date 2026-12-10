import { resolveApiBaseUrl } from "@/lib/api/resolve-api-base-url";

/** Read a cropped avatar file for PATCH `profile` (data URL). */
export function readFileAsProfilePayload(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string" || !result.startsWith("data:")) {
        reject(new Error("Could not read profile image"));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("Could not read profile image"));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * GET responses use `profile_url` — may be absolute, relative, or null.
 * Blob/data URLs (local preview) pass through unchanged.
 */
export function resolveProfileImageUrl(
  profileUrl: string | null | undefined
): string | null {
  if (!profileUrl) return null;
  if (
    profileUrl.startsWith("blob:") ||
    profileUrl.startsWith("data:") ||
    /^https?:\/\//i.test(profileUrl)
  ) {
    return profileUrl;
  }

  const base = resolveApiBaseUrl().replace(/\/+$/, "");
  const path = profileUrl.startsWith("/") ? profileUrl : `/${profileUrl}`;
  return base ? `${base}${path}` : path;
}