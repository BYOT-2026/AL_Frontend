import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryDetailResponseDtoSchema,
  enquiryItemsRequestSchema,
  normalizeEnquiryDetail,
  type EnquiryDetail,
  type EnquiryItemsRequest,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function submitEnquiryById(
  enquiryId: string,
  body: EnquiryItemsRequest
): Promise<EnquiryDetail> {
  const payload = enquiryItemsRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(
    ENQUIRY_API.submit(enquiryId),
    payload
  );

  const parsed = enquiryDetailResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiry submit succeeded but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeEnquiryDetail(parsed.data);
}