import { getEnquiryByReferenceId } from "@/features/enquiry/api/get-enquiry-by-reference";
import { updateEnquiryById } from "@/features/enquiry/api/update-enquiry";
import { getQuotationById } from "@/features/quotation/api/get-quotation";
import {
  quotationDraftReferencePatch,
  type QuotationDraftReferencePatch,
} from "@/features/quotation/model/quotation-draft-header-persist";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import { createApiError, isApiError } from "@/lib/api/errors";

async function resolveLinkedEnquiryId(
  detail: QuotationDetailModel
): Promise<string | null> {
  const enquiryId = detail.enquiryId?.trim() ?? "";
  if (enquiryId) return enquiryId;
  const referenceId = detail.referenceId.trim();
  if (!referenceId) return null;
  try {
    const lookup = await getEnquiryByReferenceId(referenceId);
    return lookup.id.trim() || null;
  } catch (error) {
    if (isApiError(error) && error.category === "not_found") {
      return null;
    }
    throw error;
  }
}

/**
 * Quotation PATCH cannot write mobile or referred_by. Persist those on the
 * shared enquiry reference, then re-read the quotation.
 */
export async function persistQuotationDraftReference(input: {
  savedDetail: QuotationDetailModel;
  header: QuotationHeaderFormValues;
}): Promise<QuotationDetailModel> {
  const patch = quotationDraftReferencePatch(input.savedDetail, input.header);
  if (!patch) {
    return input.savedDetail;
  }

  const enquiryId = await resolveLinkedEnquiryId(input.savedDetail);
  if (!enquiryId) {
    throw createApiError({
      category: "validation",
      message: "Could not save mobile number or referred by on this quotation.",
      retryable: false,
    });
  }

  await updateEnquiryById(enquiryId, patch);
  return getQuotationById(input.savedDetail.id);
}

export type { QuotationDraftReferencePatch };
