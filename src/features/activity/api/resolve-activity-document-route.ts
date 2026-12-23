import { z } from "zod";

import {
  activityDocumentRoute,
  activityDocumentTypeFromQuickLink,
} from "@/features/activity/model/activity-document-route";
import type {
  Activity,
  ActivityDocumentType,
} from "@/features/activity/model/activity.types";
import { apiIdSchema } from "@/lib/api/id";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

const quickLinksResponseSchema = z.object({
  items: z.array(
    z.object({
      document_type: z.string(),
      id: apiIdSchema,
      number: z.string(),
    })
  ),
});

const STAGE_RANK: Record<ActivityDocumentType, number> = {
  enquiry: 1,
  quotation: 2,
  sales_order: 3,
  final_order: 4,
};

function numbersMatch(left: string, right: string): boolean {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

export async function resolveActivityDocumentRoute(
  activity: Pick<
    Activity,
    "id" | "referenceId" | "documentNumber" | "documentType" | "documentId"
  >
): Promise<string> {
  const documentType = activity.documentType ?? null;
  const documentId = activity.documentId?.trim() ?? "";
  if (documentType && documentId) {
    return activityDocumentRoute(documentType, documentId, activity.id);
  }

  const api = createAppApiClient();
  const { data } = await api.get<unknown>(
    `/api/v1/references/${encodeURIComponent(activity.referenceId)}/quick-links`
  );
  const parsed = quickLinksResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Quick links response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const documentNumber = activity.documentNumber?.trim() ?? "";
  const matched = parsed.data.items.find((item) =>
    documentNumber ? numbersMatch(item.number, documentNumber) : false
  );
  const chosen =
    matched ??
    [...parsed.data.items].sort((a, b) => {
      const aType = activityDocumentTypeFromQuickLink(a.document_type);
      const bType = activityDocumentTypeFromQuickLink(b.document_type);
      return (bType ? STAGE_RANK[bType] : 0) - (aType ? STAGE_RANK[aType] : 0);
    })[0];

  const chosenType = chosen
    ? activityDocumentTypeFromQuickLink(chosen.document_type)
    : null;
  if (!chosen || !chosenType) {
    throw createApiError({
      category: "not_found",
      message: "No document is linked to this activity",
      retryable: false,
    });
  }

  return activityDocumentRoute(chosenType, chosen.id, activity.id);
}
