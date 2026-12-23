import { z } from "zod";

import type { KanbanLostCancelSource } from "@/features/workflow/model/kanban-display";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

const enquiryReasonSchema = z.object({
  reason: z.string().nullable(),
});

const quotationReasonSchema = z.object({
  reason: z.string().nullable(),
});

const salesOrderReasonSchema = z.object({
  cancel_reason: z.string().nullable().optional(),
});

function unexpectedReasonPayload(data: unknown, issues: z.ZodError): never {
  throw createApiError({
    category: "unexpected",
    message: "Cancel reason payload was unexpected",
    retryable: false,
    cause: { data, issues },
  });
}

function trimmedReason(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

export async function getKanbanLostCancelReason(
  source: KanbanLostCancelSource
): Promise<string | null> {
  const api = createAppApiClient();
  const documentId = encodeURIComponent(source.documentId);

  if (source.kind === "enquiry") {
    const { data } = await api.get<unknown>(
      `/api/v1/enquiry-orders/${documentId}`
    );
    const parsed = enquiryReasonSchema.safeParse(data);
    if (!parsed.success) unexpectedReasonPayload(data, parsed.error);
    return trimmedReason(parsed.data.reason);
  }

  if (source.kind === "quotation") {
    const { data } = await api.get<unknown>(`/api/v1/quotations/${documentId}`);
    const parsed = quotationReasonSchema.safeParse(data);
    if (!parsed.success) unexpectedReasonPayload(data, parsed.error);
    return trimmedReason(parsed.data.reason);
  }

  const { data } = await api.get<unknown>(`/api/v1/sales-orders/${documentId}`);
  const parsed = salesOrderReasonSchema.safeParse(data);
  if (!parsed.success) unexpectedReasonPayload(data, parsed.error);
  return trimmedReason(parsed.data.cancel_reason);
}
