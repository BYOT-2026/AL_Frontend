import { GRN_API } from "@/features/grn/api/endpoints";
import {
  grnResponseDtoSchema,
  grnSubmitRequestSchema,
  normalizeGrn,
  type Grn,
  type GrnSubmitRequest,
} from "@/features/grn/model/grn.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function submitGrnById(
  grnId: string,
  body: GrnSubmitRequest = {}
): Promise<Grn> {
  const payload = grnSubmitRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(GRN_API.submit(grnId), payload);

  const parsed = grnResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "GRN submit response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeGrn(parsed.data);
}