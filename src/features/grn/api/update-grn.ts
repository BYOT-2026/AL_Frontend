import { GRN_API } from "@/features/grn/api/endpoints";
import {
  grnResponseDtoSchema,
  grnUpdateRequestSchema,
  normalizeGrn,
  type Grn,
  type GrnUpdateRequest,
} from "@/features/grn/model/grn.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateGrnById(
  grnId: string,
  body: GrnUpdateRequest
): Promise<Grn> {
  const payload = grnUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(GRN_API.byId(grnId), payload);

  const parsed = grnResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "GRN was updated but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeGrn(parsed.data);
}