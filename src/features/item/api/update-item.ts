import { ITEM_API } from "@/features/item/api/endpoints";
import {
  itemResponseDtoSchema,
  itemUpdateRequestSchema,
  normalizeItem,
  type Item,
  type ItemUpdateRequest,
} from "@/features/item/model/item.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateItemById(
  itemId: string,
  body: ItemUpdateRequest
): Promise<Item> {
  const payload = itemUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(ITEM_API.byId(itemId), payload);

  const parsed = itemResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Item was updated but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeItem(parsed.data);
}