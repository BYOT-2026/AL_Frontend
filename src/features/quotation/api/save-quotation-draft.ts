import { deleteQuotationItemById } from "@/features/quotation/api/delete-quotation-item";
import { updateQuotationById } from "@/features/quotation/api/update-quotation";
import type { QuotationPatchRequestBody } from "@/features/quotation/model/quotation-form-mappers";
import { quotationRemovedServerLineIds } from "@/features/quotation/model/quotation-line-sync";
import type { QuotationLineFormValues } from "@/features/quotation/model/quotation-form.schema";
import type {
  QuotationDetailModel,
  QuotationItemModel,
} from "@/features/quotation/model/quotation.types";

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

  for (const lineId of removedIds) {
    await deleteQuotationItemById(quotationId, lineId);
  }

  return updateQuotationById(quotationId, options.patch);
}