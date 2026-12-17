import { QUOTATION_API } from "@/features/quotation/api/endpoints";
import {
  splitListResponseDtoSchema,
  type QuotationSplit,
} from "@/features/quotation/model/quotation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listQuotationItemSplits(
  quotationItemId: string
): Promise<QuotationSplit[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(
    QUOTATION_API.itemSplits(quotationItemId)
  );

  const parsed = splitListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Quotation splits payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return parsed.data.items;
}