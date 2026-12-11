import { ITEM_API } from "@/features/item/api/endpoints";
import {
  itemListResponseDtoSchema,
  listItemsQuerySchema,
  normalizeItem,
  type Item,
  type ListItemsQuery,
} from "@/features/item/model/item.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type ItemListPage = {
  items: Item[];
  limit: number;
  offset: number;
  total: number;
};

export async function listItems(query: ListItemsQuery = {}): Promise<ItemListPage> {
  const params = listItemsQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(ITEM_API.list, {
    query: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.brand ? { brand: params.brand } : {}),
      ...(params.item_type ? { item_type: params.item_type } : {}),
      ...(params.type_of_supply ? { type_of_supply: params.type_of_supply } : {}),
      ...(params.is_stock_item !== undefined
        ? { is_stock_item: params.is_stock_item }
        : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = itemListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Items list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeItem),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}