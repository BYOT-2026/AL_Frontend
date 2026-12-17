import { QUOTATION_API } from "@/features/quotation/api/endpoints";
import {
  normalizeQuotationDetail,
  quotationDetailResponseDtoSchema,
  type QuotationDetailModel,
} from "@/features/quotation/model/quotation.types";
import type { QuotationCreateRequest } from "@/features/quotation/model/quotation-form-mappers";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createQuotation(
  body: QuotationCreateRequest
): Promise<QuotationDetailModel> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(QUOTATION_API.list, body);

  const parsed = quotationDetailResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Quotation was created but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeQuotationDetail(parsed.data);
}