/**
 * Maps a GET enquiry JSON body to the `media_files` wire shape before Zod parse.
 * Use when the running API still returns `media_urls` (string[]) instead of objects.
 */
export function adaptEnquiryGetPayloadForParse(data: unknown): unknown {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    return data;
  }

  const body = data as Record<string, unknown>;
  if (body.media_files !== undefined) {
    return data;
  }

  const urls = body.media_urls;
  if (!Array.isArray(urls)) {
    return data;
  }

  const { media_urls: _legacy, ...rest } = body;
  return {
    ...rest,
    media_files: urls.map((entry) => {
      if (typeof entry === "string") {
        return { url: entry, type: "", filename: null };
      }
      return entry;
    }),
  };
}