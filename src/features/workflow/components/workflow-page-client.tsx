"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { PageContainer } from "@/components/layouts/page";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { kanbanListQueryKey } from "@/features/workflow/api/kanban-query";
import { listKanbanCards } from "@/features/workflow/api/list-kanban";
import { WorkflowKanban } from "@/features/workflow/components/workflow-kanban";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";

export function WorkflowPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const { isBootstrapping } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQ = searchParams.get("q") ?? "";

  const replaceQuery = React.useCallback(
    (q: string) => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [pathname, router]
  );

  const { searchInput, setSearchInput } = useDebouncedListSearchQuery({
    urlQ,
    onCommit: replaceQuery,
  });

  const query = useQuery({
    queryKey: kanbanListQueryKey(urlQ),
    enabled: queriesEnabled,
    queryFn: () => listKanbanCards(urlQ),
    refetchOnMount: "always",
  });

  if (isBootstrapping) return null;

  return (
    <>
      <DashboardChrome />
      <PageContainer className="min-w-0 overflow-hidden">
        <ListSearchInput
          placeholder="Search workflow..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          aria-label="Search workflow"
        />
        {query.isLoading ? (
          <p className="text-muted-foreground py-10 text-center text-sm">
            Loading workflow…
          </p>
        ) : null}
        {query.isError ? (
          <EmptyState
            title="Could not load workflow"
            description={userFacingApiMessage(query.error)}
          />
        ) : null}
        {query.data ? (
          <WorkflowKanban cards={query.data.items} counts={query.data.counts} />
        ) : null}
      </PageContainer>
    </>
  );
}
