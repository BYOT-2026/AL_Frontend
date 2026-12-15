import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryDetailResponseDtoSchema,
  enquiryUpdateRequestSchema,
  normalizeEnquiryDetail,
  type EnquiryDetail,
  type EnquiryUpdateRequest,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateEnquiryById(
  enquiryId: string,
  body: EnquiryUpdateRequest
): Promise<EnquiryDetail> {
  const payload = enquiryUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    ENQUIRY_API.byId(enquiryId),
    payload
  );

  const parsed = enquiryDetailResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiry update succeeded but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeEnquiryDetail(parsed.data);
}