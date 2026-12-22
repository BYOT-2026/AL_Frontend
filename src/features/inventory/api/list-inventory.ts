import { INVENTORY_API } from "@/features/inventory/api/endpoints";
import {
  inventoryListResponseDtoSchema,
  listInventoryQuerySchema,
  normalizeInventoryItem,
  type InventoryItem,
  type ListInventoryQuery,
} from "@/features/inventory/model/inventory.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type InventoryListPage = {
  items: InventoryItem[];
  limit: number;
  offset: number;
  total: number;
};

export async function listInventory(
  query: ListInventoryQuery = {}
): Promise<InventoryListPage> {
  const params = listInventoryQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(INVENTORY_API.list, {
    query: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.q ? { q: params.q } : {}),
      ...(params.brand ? { brand: params.brand } : {}),
      ...(params.category ? { category: params.category } : {}),
      ...(params.include_zero === true ? { include_zero: true } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = inventoryListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Inventory list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeInventoryItem),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}