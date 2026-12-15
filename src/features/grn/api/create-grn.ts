import { GRN_API } from "@/features/grn/api/endpoints";
import {
  grnCreateRequestSchema,
  grnResponseDtoSchema,
  normalizeGrn,
  type Grn,
  type GrnCreateRequest,
} from "@/features/grn/model/grn.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createGrn(body: GrnCreateRequest): Promise<Grn> {
  const payload = grnCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(GRN_API.create, payload);

  const parsed = grnResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "GRN was created but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeGrn(parsed.data);
}