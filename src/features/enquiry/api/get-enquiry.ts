import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import { adaptEnquiryGetPayloadForParse } from "@/features/enquiry/model/adapt-enquiry-get-payload";
import {
  enquiryGetResponseDtoSchema,
  normalizeEnquiryGet,
  type EnquiryDetail,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getEnquiryById(enquiryId: string): Promise<EnquiryDetail> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(ENQUIRY_API.byId(enquiryId));

  const parsed = enquiryGetResponseDtoSchema.safeParse(
    adaptEnquiryGetPayloadForParse(data)
  );
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiry payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeEnquiryGet(parsed.data);
}