"use client";

import { MasterListPlaceholderScreen } from "@/features/masters/components/master-list-placeholder-screen";
import type { MasterScreenApiBinding } from "@/lib/masters/master-api-routes";

export type MasterListPageClientProps = {
  title: string;
  createButtonLabel: string;
  apiBinding?: MasterScreenApiBinding;
  onCreate?: () => void;
};

/** Placeholder master routes — signed-in only (`useAuthenticatedQueriesEnabled`). */
export function MasterListPageClient({
  title,
  createButtonLabel,
  apiBinding,
  onCreate,
}: MasterListPageClientProps) {
  return (
    <MasterListPlaceholderScreen
      title={title}
      createButtonLabel={createButtonLabel}
      apiBinding={apiBinding}
      showCreateAction
      onCreate={onCreate}
    />
  );
}