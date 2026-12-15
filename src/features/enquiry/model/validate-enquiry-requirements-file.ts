import {
  ENQUIRY_REQUIREMENTS_IMAGE_MEDIA_TYPES,
  resolveEnquiryRequirementsAttachMediaType,
} from "@/features/enquiry/model/enquiry-requirements-attach";

const IMAGE_MEDIA_SET = new Set<string>(ENQUIRY_REQUIREMENTS_IMAGE_MEDIA_TYPES);

async function imageFileDecodes(file: File): Promise<boolean> {
  try {
    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(file);
      bitmap.close();
      return true;
    }
  } catch {
    return false;
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(true);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };
    img.src = url;
  });
}

export type EnquiryRequirementsFileValidation =
  | { ok: true }
  | { ok: false; title: string; description?: string };

export async function validateEnquiryRequirementsFile(
  file: File
): Promise<EnquiryRequirementsFileValidation> {
  if (file.size === 0) {
    return {
      ok: false,
      title: "File is empty",
      description: "Choose a requirements file that contains data.",
    };
  }

  const mediaType = resolveEnquiryRequirementsAttachMediaType(file);
  if (!mediaType) {
    return {
      ok: false,
      title: "Unsupported file type",
      description:
        "Use an image, PDF, Excel (.xls, .xlsx), or Word document (.doc, .docx).",
    };
  }

  if (IMAGE_MEDIA_SET.has(mediaType)) {
    const decodes = await imageFileDecodes(file);
    if (!decodes) {
      return {
        ok: false,
        title: "Image could not be read",
        description: "The file looks corrupt or is not a valid image.",
      };
    }
  }

  return { ok: true };
}