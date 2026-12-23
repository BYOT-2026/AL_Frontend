import {
  kanbanListDtoSchema,
  normalizeKanbanCard,
  normalizeKanbanCounts,
  type KanbanListResult,
} from "@/features/workflow/model/kanban.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

const KANBAN_PAGE_LIMIT = 100;

export async function listKanbanCards(q?: string): Promise<KanbanListResult> {
  const api = createAppApiClient();
  const items: KanbanListResult["items"] = [];
  let offset = 0;
  let counts: KanbanListResult["counts"] | null = null;
  let total = 0;

  for (;;) {
    const { data } = await api.get<unknown>("/api/v1/kanban", {
      query: {
        limit: KANBAN_PAGE_LIMIT,
        offset,
        ...(q?.trim() ? { q: q.trim() } : {}),
      },
    });
    const parsed = kanbanListDtoSchema.safeParse(data);
    if (!parsed.success) {
      throw createApiError({
        category: "unexpected",
        message: "Kanban list payload was unexpected",
        retryable: false,
        cause: { data, issues: parsed.error.issues },
      });
    }
    counts = normalizeKanbanCounts(parsed.data.counts);
    total = parsed.data.total;
    items.push(...parsed.data.items.map(normalizeKanbanCard));
    if (parsed.data.items.length === 0 || items.length >= total) {
      break;
    }
    offset += parsed.data.items.length;
  }

  return {
    items,
    counts: counts ?? {
      enquiry: 0,
      salesQuotation: 0,
      salesOrder: 0,
      finalOrder: 0,
      lost: 0,
    },
    total,
  };
}
