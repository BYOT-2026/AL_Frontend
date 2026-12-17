import { QUOTATION_API } from "@/features/quotation/api/endpoints";
import {
  normalizeQuotationDetail,
  quotationDetailResponseDtoSchema,
  type QuotationDetailModel,
} from "@/features/quotation/model/quotation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getQuotationById(
  quotationId: string
): Promise<QuotationDetailModel> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(QUOTATION_API.byId(quotationId));

  const parsed = quotationDetailResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Quotation detail payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeQuotationDetail(parsed.data);
}