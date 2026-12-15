import { ENQUIRY_API } from "@/features/enquiry/api/endpoints";
import {
  enquiryLookupResponseDtoSchema,
  normalizeEnquiryLookup,
  type EnquiryLookup,
} from "@/features/enquiry/model/enquiry.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getEnquiryByReferenceId(
  referenceId: string
): Promise<EnquiryLookup> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(ENQUIRY_API.byReference(referenceId));

  const parsed = enquiryLookupResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Enquiry lookup payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeEnquiryLookup(parsed.data);
}