import { PURCHASE_LIST_API } from "@/features/purchase-list/api/endpoints";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { z } from "zod";

const cancelResponseSchema = z.object({
  cancelled_count: z.number().int().nonnegative(),
});

export async function cancelPurchaseQueueItems(
  queueKeys: readonly string[]
): Promise<number> {
  const keys = [...new Set(queueKeys.map((key) => key.trim()).filter(Boolean))];
  if (keys.length === 0) {
    throw createApiError({
      category: "validation",
      message: "Select at least one row in the purchase queue.",
      retryable: false,
    });
  }

  const api = createAppApiClient();
  const { data } = await api.post<unknown>(PURCHASE_LIST_API.queueCancel, {
    queue_keys: keys,
  });
  const parsed = cancelResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Purchase queue cancel response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return parsed.data.cancelled_count;
}