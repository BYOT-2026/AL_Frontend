import { getEnquiryById } from "@/features/enquiry/api/get-enquiry";
import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryDetailResponseDtoSchema,
  enquiryResponseDtoSchema,
  enquiryCreateRequestSchema,
  normalizeEnquiry,
  normalizeEnquiryDetail,
  type EnquiryCreateRequest,
  type EnquiryDetail,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createEnquiry(
  body: EnquiryCreateRequest
): Promise<EnquiryDetail> {
  const payload = enquiryCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(ENQUIRY_API.create, payload);

  const detailParsed = enquiryDetailResponseDtoSchema.safeParse(data);
  if (detailParsed.success) {
    return normalizeEnquiryDetail(detailParsed.data);
  }

  const summaryParsed = enquiryResponseDtoSchema.safeParse(data);
  if (summaryParsed.success) {
    return getEnquiryById(normalizeEnquiry(summaryParsed.data).id);
  }

  throw createApiError({
    category: "unexpected",
    message: "Enquiry was created but the response was unexpected",
    retryable: false,
    cause: { data, issues: detailParsed.error.issues },
  });
}