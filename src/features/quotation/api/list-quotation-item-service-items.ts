import { QUOTATION_API } from "@/features/quotation/api/endpoints";
import {
  serviceItemListResponseDtoSchema,
  type QuotationServiceItem,
} from "@/features/quotation/model/quotation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listQuotationItemServiceItems(
  quotationItemId: string
): Promise<QuotationServiceItem[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(
    QUOTATION_API.itemServiceItems(quotationItemId)
  );

  const parsed = serviceItemListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Quotation service items payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return parsed.data.items;
}