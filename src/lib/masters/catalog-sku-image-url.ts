import { resolveEnquiryMediaHref } from "@/lib/api/media-asset-proxy";

/** Resolve `image_url` from item or temp-item API responses for display and export. */
export function resolveCatalogSkuImageUrl(
  imageUrl: string | null | undefined
): string | null {
  const trimmed = imageUrl?.trim() ?? "";
  if (!trimmed) return null;
  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const href = resolveEnquiryMediaHref(trimmed);
  return href || null;
}