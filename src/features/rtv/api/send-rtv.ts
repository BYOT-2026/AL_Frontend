import { RTV_API } from "@/features/rtv/api/endpoints";
import {
  normalizeRtv,
  rtvResponseDtoSchema,
  type RtvRecord,
} from "@/features/rtv/model/rtv.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function sendRtvById(rtvId: string): Promise<RtvRecord> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(RTV_API.send(rtvId));

  const parsed = rtvResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "RTV was updated but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeRtv(parsed.data);
}