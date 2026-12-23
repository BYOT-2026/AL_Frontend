import type { QueryClient } from "@tanstack/react-query";

import { createQueryKey } from "@/lib/query/query-keys";

export function kanbanListQueryKey(q = "") {
  return createQueryKey("kanban", "list", { q });
}

export function kanbanQueryKey() {
  return createQueryKey("kanban");
}

export async function invalidateKanbanQueries(
  queryClient: QueryClient
): Promise<void> {
  await queryClient.invalidateQueries({ queryKey: kanbanQueryKey() });
}
