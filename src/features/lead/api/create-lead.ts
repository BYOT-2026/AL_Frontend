import { LEAD_API } from "@/features/lead/api/endpoints";
import {
  leadCreateRequestSchema,
  leadResponseDtoSchema,
  normalizeLead,
  type Lead,
  type LeadCreateRequest,
} from "@/features/lead/model/lead.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createLead(body: LeadCreateRequest): Promise<Lead> {
  const payload = leadCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(LEAD_API.list, payload);

  const parsed = leadResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Lead was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeLead(parsed.data);
}