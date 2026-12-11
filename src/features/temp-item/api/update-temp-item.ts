import { TEMP_ITEM_API } from "@/features/temp-item/api/endpoints";
import {
  normalizeTempItem,
  tempItemResponseDtoSchema,
  tempItemUpdateRequestSchema,
  type TempItem,
  type TempItemUpdateRequest,
} from "@/features/temp-item/model/temp-item.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateTempItemById(
  tempItemId: string,
  body: TempItemUpdateRequest
): Promise<TempItem> {
  const payload = tempItemUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    TEMP_ITEM_API.byId(tempItemId),
    payload
  );

  const parsed = tempItemResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Mock was updated but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeTempItem(parsed.data);
}