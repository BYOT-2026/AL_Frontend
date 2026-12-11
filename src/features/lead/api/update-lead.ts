import { LEAD_API } from "@/features/lead/api/endpoints";
import {
  leadResponseDtoSchema,
  leadUpdateRequestSchema,
  normalizeLead,
  type Lead,
  type LeadUpdateRequest,
} from "@/features/lead/model/lead.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateLeadById(
  leadId: string,
  body: LeadUpdateRequest
): Promise<Lead> {
  const payload = leadUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(LEAD_API.byId(leadId), payload);

  const parsed = leadResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Lead was updated but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeLead(parsed.data);
}