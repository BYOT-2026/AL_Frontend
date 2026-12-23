import { updateQuotationById } from "@/features/quotation/api/update-quotation";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import { QUOTATION_WIRE_STATUS_CANCELLED } from "@/features/quotation/model/quotation-status-wire";

export async function markQuotationCancelledById(
  quotationId: string,
  reasonCode: string
): Promise<QuotationDetailModel> {
  return updateQuotationById(quotationId, {
    status: QUOTATION_WIRE_STATUS_CANCELLED,
    reason: reasonCode.trim(),
  });
}
