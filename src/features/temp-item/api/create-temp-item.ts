import { TEMP_ITEM_API } from "@/features/temp-item/api/endpoints";
import {
  normalizeTempItem,
  tempItemCreateRequestSchema,
  tempItemResponseDtoSchema,
  type TempItem,
  type TempItemCreateRequest,
} from "@/features/temp-item/model/temp-item.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createTempItem(
  body: TempItemCreateRequest
): Promise<TempItem> {
  const payload = tempItemCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(TEMP_ITEM_API.list, payload);

  const parsed = tempItemResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Mock was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeTempItem(parsed.data);
}