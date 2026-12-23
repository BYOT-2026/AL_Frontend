import { QUOTATION_API } from "@/features/quotation/api/endpoints";
import {
  normalizeQuotationDetail,
  quotationDetailResponseDtoSchema,
  type QuotationDetailModel,
} from "@/features/quotation/model/quotation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function submitQuotationById(
  quotationId: string,
  isCredited: boolean
): Promise<QuotationDetailModel> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(QUOTATION_API.submit(quotationId), {
    is_credited: isCredited,
  });

  const parsed = quotationDetailResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Quotation submit response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeQuotationDetail(parsed.data);
}
