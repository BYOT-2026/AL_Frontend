export const GRN_INVOICE_IMAGE_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const GRN_INVOICE_ATTACH_MEDIA_TYPES = [
  ...GRN_INVOICE_IMAGE_MEDIA_TYPES,
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
] as const;

const GRN_INVOICE_ATTACH_MEDIA_SET = new Set<string>(
  GRN_INVOICE_ATTACH_MEDIA_TYPES
);

const EXTENSION_TO_MEDIA_TYPE: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".csv": "text/csv",
};

export const GRN_INVOICE_CAPTURE_ACCEPT = GRN_INVOICE_IMAGE_MEDIA_TYPES.join(",");

export const GRN_INVOICE_ATTACH_ACCEPT = [
  ...GRN_INVOICE_IMAGE_MEDIA_TYPES,
  "application/pdf",
  ".pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xlsx",
  "application/vnd.ms-excel",
  ".xls",
  "text/csv",
  ".csv",
].join(",");

function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

export function resolveGrnInvoiceAttachMediaType(file: {
  name: string;
  type: string;
}): string | null {
  const declared = file.type?.trim();
  if (declared && GRN_INVOICE_ATTACH_MEDIA_SET.has(declared)) {
    return declared;
  }
  const fromExt = EXTENSION_TO_MEDIA_TYPE[fileExtension(file.name)];
  return fromExt ?? null;
}

export function isGrnInvoiceSpreadsheetMediaType(mediaType: string): boolean {
  return (
    mediaType === "text/csv" ||
    mediaType === "application/vnd.ms-excel" ||
    mediaType ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
}

export function isGrnInvoiceBinaryDocumentMediaType(mediaType: string): boolean {
  return (
    mediaType === "application/pdf" ||
    GRN_INVOICE_IMAGE_MEDIA_TYPES.includes(
      mediaType as (typeof GRN_INVOICE_IMAGE_MEDIA_TYPES)[number]
    )
  );
}