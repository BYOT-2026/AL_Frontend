import { resolveEnquiryMediaHref } from "@/lib/api/media-asset-proxy";

/** Browser URL for enquiry `media_urls` (API paths, API origin, or proxied storage). */
export function resolveEnquiryMediaUrl(raw: string): string {
  return resolveEnquiryMediaHref(raw);
}

export type EnquiryMediaKind =
  | "image"
  | "pdf"
  | "spreadsheet"
  | "document"
  | "unknown";

function mediaKindFromPath(path: string): EnquiryMediaKind | null {
  const lower = path.toLowerCase();
  if (/\.(png|jpe?g|gif|webp|bmp|avif|svg)$/.test(lower)) return "image";
  if (lower.endsWith(".pdf")) return "pdf";
  if (/\.(xlsx?|csv)$/.test(lower)) return "spreadsheet";
  if (/\.(docx?)$/.test(lower)) return "document";
  return null;
}

export function enquiryMediaKindFromUrl(
  url: string,
  fileLabel?: string
): EnquiryMediaKind {
  const path = url.split("?")[0]?.split("#")[0] ?? "";
  const fromUrl = mediaKindFromPath(path);
  if (fromUrl) return fromUrl;
  const label = fileLabel?.trim() ?? "";
  if (label !== "") {
    const fromLabel = mediaKindFromPath(label);
    if (fromLabel) return fromLabel;
  }
  return "unknown";
}

export function enquiryMediaLabelFromUrl(url: string, index: number): string {
  try {
    const trimmed = url.trim();
    const pathname = /^https?:\/\//i.test(trimmed)
      ? new URL(trimmed).pathname
      : trimmed.startsWith("/")
        ? trimmed
        : `/${trimmed}`;
    const segment = pathname.split("/").filter(Boolean).pop();
    if (segment) {
      return decodeURIComponent(segment);
    }
  } catch {
    // fall through
  }
  return `File ${index + 1}`;
}