import { GRN_API } from "@/features/grn/api/endpoints";
import {
  grnResponseDtoSchema,
  normalizeGrn,
  type Grn,
} from "@/features/grn/model/grn.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function cancelGrnById(grnId: string): Promise<Grn> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(GRN_API.cancel(grnId));

  const parsed = grnResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "GRN cancel response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeGrn(parsed.data);
}