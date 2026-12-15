import type { EnquiryMediaFile } from "@/features/enquiry/model/enquiry.types";
import { resolveEnquiryMediaHref } from "@/lib/api/media-asset-proxy";

/** Browser URL for enquiry media `url` (API paths, API origin, or proxied storage). */
export function resolveEnquiryMediaUrl(raw: string): string {
  return resolveEnquiryMediaHref(raw);
}

export type EnquiryMediaKind =
  | "image"
  | "pdf"
  | "spreadsheet"
  | "document"
  | "unknown";

function mediaKindFromMime(mediaType: string): EnquiryMediaKind | null {
  const token = mediaType.trim().toLowerCase();
  if (token === "") return null;
  if (token.startsWith("image/")) return "image";
  if (token === "application/pdf") return "pdf";
  if (
    token === "text/csv" ||
    token === "application/vnd.ms-excel" ||
    token.includes("spreadsheet")
  ) {
    return "spreadsheet";
  }
  if (token.includes("word") || token === "application/msword") {
    return "document";
  }
  return null;
}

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

export function enquiryMediaDisplayLabel(
  file: Pick<EnquiryMediaFile, "url" | "fileName">,
  index: number
): string {
  const uploadedName = file.fileName?.trim() ?? "";
  if (uploadedName !== "") return uploadedName;
  return enquiryMediaLabelFromUrl(file.url, index);
}

export function enquiryMediaKindFromFile(
  file: Pick<EnquiryMediaFile, "url" | "mediaType" | "fileName">,
  resolvedHref?: string
): EnquiryMediaKind {
  const fromMime = mediaKindFromMime(file.mediaType);
  if (fromMime) return fromMime;
  const href = resolvedHref ?? file.url;
  const label = file.fileName?.trim() ?? "";
  return enquiryMediaKindFromUrl(href, label || undefined);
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