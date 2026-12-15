export const ENQUIRY_REQUIREMENTS_IMAGE_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const ENQUIRY_REQUIREMENTS_ATTACH_MEDIA_TYPES = [
  ...ENQUIRY_REQUIREMENTS_IMAGE_MEDIA_TYPES,
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

const ENQUIRY_REQUIREMENTS_ATTACH_MEDIA_SET = new Set<string>(
  ENQUIRY_REQUIREMENTS_ATTACH_MEDIA_TYPES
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
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export const ENQUIRY_REQUIREMENTS_ATTACH_ACCEPT = [
  "image/*",
  "application/pdf",
  ".pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xlsx",
  "application/vnd.ms-excel",
  ".xls",
  "application/msword",
  ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".docx",
].join(",");

function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

export function resolveEnquiryRequirementsAttachMediaType(file: {
  name: string;
  type: string;
}): string | null {
  const declared = file.type?.trim();
  if (declared && ENQUIRY_REQUIREMENTS_ATTACH_MEDIA_SET.has(declared)) {
    return declared;
  }
  const fromExt = EXTENSION_TO_MEDIA_TYPE[fileExtension(file.name)];
  return fromExt ?? null;
}

export function isEnquiryRequirementsAttachAllowed(file: File): boolean {
  return resolveEnquiryRequirementsAttachMediaType(file) !== null;
}