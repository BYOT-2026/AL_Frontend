import { QUOTATION_API } from "@/features/quotation/api/endpoints";
import { createAppApiClient } from "@/lib/api/client";

export async function deleteQuotationItemById(
  quotationId: string,
  quotationItemId: string
): Promise<void> {
  const api = createAppApiClient();
  await api.delete(
    QUOTATION_API.deleteItem(quotationId, quotationItemId)
  );
}