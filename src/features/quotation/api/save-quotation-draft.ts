import { deleteQuotationItemById } from "@/features/quotation/api/delete-quotation-item";
import { updateQuotationById } from "@/features/quotation/api/update-quotation";
import type { QuotationPatchRequestBody } from "@/features/quotation/model/quotation-form-mappers";
import { quotationRemovedServerLineIds } from "@/features/quotation/model/quotation-line-sync";
import type { QuotationLineFormValues } from "@/features/quotation/model/quotation-form.schema";
import type {
  QuotationDetailModel,
  QuotationItemModel,
} from "@/features/quotation/model/quotation.types";
import { isApiError } from "@/lib/api/errors";

async function deleteQuotationLinesIgnoringNotFound(
  quotationId: string,
  lineIds: readonly string[]
): Promise<void> {
  const uniqueIds = [...new Set(lineIds.map((id) => id.trim()).filter(Boolean))];
  for (const lineId of uniqueIds) {
    try {
      await deleteQuotationItemById(quotationId, lineId);
    } catch (error) {
      if (isApiError(error) && error.category === "not_found") {
        continue;
      }
      throw error;
    }
  }
}

/** Applies UI removals (DELETE) then line edits (PATCH). */
export async function saveQuotationDraftById(
  quotationId: string,
  options: {
    previousItems: readonly QuotationItemModel[];
    patch: QuotationPatchRequestBody;
    formLines: readonly QuotationLineFormValues[];
  }
): Promise<QuotationDetailModel> {
  const removedIds = quotationRemovedServerLineIds(
    options.previousItems,
    options.formLines
  );

  await deleteQuotationLinesIgnoringNotFound(quotationId, removedIds);

  return updateQuotationById(quotationId, options.patch);
}
