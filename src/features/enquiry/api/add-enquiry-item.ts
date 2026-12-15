import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryGetItemResponseDtoSchema,
  enquiryItemCreateRequestSchema,
  normalizeEnquiryGetItem,
  type EnquiryItem,
  type EnquiryItemCreateRequest,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function addEnquiryItemById(
  enquiryId: string,
  body: EnquiryItemCreateRequest
): Promise<EnquiryItem> {
  const payload = enquiryItemCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(
    ENQUIRY_API.items(enquiryId),
    payload
  );

  const parsed = enquiryGetItemResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiry item was added but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeEnquiryGetItem(parsed.data);
}