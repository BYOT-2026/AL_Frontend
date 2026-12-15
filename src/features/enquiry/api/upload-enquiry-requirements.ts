import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import { isEnquiryRequirementsAttachAllowed } from "@/features/enquiry/model/enquiry-requirements-attach";
import {
  normalizeRequirementUpload,
  requirementUploadResponseDtoSchema,
  type RequirementUploadResult,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

const UPLOAD_TIMEOUT_MS = 120_000;

/**
 * OpenAPI lists `200` only; the API may respond with `202` when `timed_out` is
 * true. The client treats any 2xx as success and parses `RequirementUploadResponse`.
 */
export async function uploadEnquiryRequirements(
  enquiryId: string,
  file: File
): Promise<RequirementUploadResult> {
  if (!isEnquiryRequirementsAttachAllowed(file)) {
    throw createApiError({
      category: "validation",
      message:
        "Use an image, PDF, Excel (.xls, .xlsx), or Word document (.doc, .docx).",
      retryable: false,
    });
  }

  const formData = new FormData();
  formData.append("enquiry_id", enquiryId);
  formData.append("file", file);

  const api = createAppApiClient();
  const { data } = await api.post<unknown>(ENQUIRY_API.uploadRequirements, formData, {
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });

  const parsed = requirementUploadResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Requirements upload succeeded but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeRequirementUpload(parsed.data);
}