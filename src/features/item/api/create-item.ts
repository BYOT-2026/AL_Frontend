import { ITEM_API } from "@/features/item/api/endpoints";
import {
  itemCreateRequestSchema,
  itemResponseDtoSchema,
  normalizeItem,
  type Item,
  type ItemCreateRequest,
} from "@/features/item/model/item.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createItem(body: ItemCreateRequest): Promise<Item> {
  const payload = itemCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(ITEM_API.list, payload);

  const parsed = itemResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Item was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeItem(parsed.data);
}