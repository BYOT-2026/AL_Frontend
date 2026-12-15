import { GRN_API } from "@/features/grn/api/endpoints";
import {
  grnDetailResponseDtoSchema,
  normalizeGrnDetail,
  type GrnDetail,
} from "@/features/grn/model/grn.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getGrnById(grnId: string): Promise<GrnDetail> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(GRN_API.byId(grnId));

  const parsed = grnDetailResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "GRN detail payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeGrnDetail(parsed.data);
}