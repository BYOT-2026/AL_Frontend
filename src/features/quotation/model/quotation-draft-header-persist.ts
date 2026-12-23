import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

export type QuotationDraftReferencePatch = {
  mobile_number?: string | null;
  referred_by?: string | null;
};

function trimmedOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

/** Fields QuotationPatchRequest cannot write; they live on the shared reference. */
export function quotationDraftReferencePatch(
  saved: Pick<QuotationDetailModel, "mobileNumber" | "referredBy">,
  header: Pick<QuotationHeaderFormValues, "mobile" | "referredBy">
): QuotationDraftReferencePatch | null {
  const nextMobile = trimmedOrNull(header.mobile);
  const nextReferredBy = trimmedOrNull(header.referredBy);
  const savedMobile = trimmedOrNull(saved.mobileNumber);
  const savedReferredBy = trimmedOrNull(saved.referredBy);
  const patch: QuotationDraftReferencePatch = {};
  if (nextMobile !== savedMobile) {
    patch.mobile_number = nextMobile;
  }
  if (nextReferredBy !== savedReferredBy) {
    patch.referred_by = nextReferredBy;
  }
  return Object.keys(patch).length > 0 ? patch : null;
}
