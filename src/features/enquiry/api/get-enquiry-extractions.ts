import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryExtractionsResponseDtoSchema,
  normalizeEnquiryExtractionsResponse,
  type EnquiryExtraction,
} from "@/features/enquiry/model/enquiry-extraction.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getEnquiryExtractions(
  enquiryId: string,
  signal?: AbortSignal
): Promise<EnquiryExtraction[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(ENQUIRY_API.extractions(enquiryId), {
    signal,
  });

  const parsed = enquiryExtractionsResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiry extractions response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeEnquiryExtractionsResponse(parsed.data);
}
