import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryItemsRequestSchema,
  enquirySubmitResponseDtoSchema,
  normalizeEnquiryDetail,
  type EnquiryDetail,
  type EnquiryItemsRequest,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type EnquirySubmitResult = {
  enquiry: EnquiryDetail;
  /** Draft quotation created on submit (required by OpenAPI). */
  quotationId: string;
};

export async function submitEnquiryById(
  enquiryId: string,
  body: EnquiryItemsRequest
): Promise<EnquirySubmitResult> {
  const payload = enquiryItemsRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(
    ENQUIRY_API.submit(enquiryId),
    payload
  );

  const parsed = enquirySubmitResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiry submit succeeded but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const { quotation_id: quotationId, ...detailDto } = parsed.data;
  return {
    enquiry: normalizeEnquiryDetail(detailDto),
    quotationId,
  };
}