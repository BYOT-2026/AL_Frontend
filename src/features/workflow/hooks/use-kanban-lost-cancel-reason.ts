import { useQuery } from "@tanstack/react-query";

import { getKanbanLostCancelReason } from "@/features/workflow/api/get-kanban-lost-cancel-reason";
import type { KanbanLostCancelSource } from "@/features/workflow/model/kanban-display";
import { createQueryKey } from "@/lib/query/query-keys";

export function kanbanLostCancelReasonQueryKey(source: KanbanLostCancelSource) {
  return createQueryKey(
    "kanban",
    "lost-reason",
    source.kind,
    source.documentId
  );
}

export function useKanbanLostCancelReason(
  source: KanbanLostCancelSource | null,
  enabled: boolean
) {
  return useQuery({
    queryKey: source
      ? kanbanLostCancelReasonQueryKey(source)
      : createQueryKey("kanban", "lost-reason", "idle"),
    enabled: enabled && source != null,
    queryFn: () => {
      if (source == null) {
        return Promise.resolve(null);
      }
      return getKanbanLostCancelReason(source);
    },
  });
}
