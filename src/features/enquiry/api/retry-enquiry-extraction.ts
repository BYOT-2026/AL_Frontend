import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import { retryEnquiryExtractionResponseDtoSchema } from "@/features/enquiry/model/enquiry-extraction.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function retryEnquiryExtraction(
  extractionId: string
): Promise<{ id?: string; status: string }> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(
    ENQUIRY_API.retryExtraction(extractionId)
  );

  const parsed = retryEnquiryExtractionResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Extraction retry response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return parsed.data;
}
