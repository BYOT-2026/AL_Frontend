"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { GrnsScreen } from "@/features/grn/components/grns-screen";
import { useGrnsList } from "@/features/grn/hooks/use-grns-list";
import { getGrnById } from "@/features/grn/api/get-grn";
import {
  grnDetailQueryKey,
  seedGrnDetailQueryCache,
} from "@/features/grn/lib/grn-detail-query-cache";
import {
  grnsListApiStatus,
  grnsListOffset,
  grnsListUrlPatch,
  parseGrnsListUrl,
  type GrnsListStatusFilter,
} from "@/features/grn/model/grns-list-url";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { BUYING_GRNS_NEW_ROUTE } from "@/lib/routes/master-routes";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 350;

export function GrnsPageClient() {
  const canManage = useRequirePermission("grn.manage");
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlState = React.useMemo(
    () => parseGrnsListUrl(searchParams),
    [searchParams]
  );
  const offset = grnsListOffset(urlState.page, PAGE_SIZE);

  const [searchInput, setSearchInput] = React.useState(urlState.q);

  React.useEffect(() => {
    setSearchInput(urlState.q);
  }, [urlState.q]);

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + grnsListUrlPatch(next));
    },
    [pathname, router, urlState]
  );

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      if (searchInput.trim() === urlState.q.trim()) return;
      replaceListUrl({ page: 1, q: searchInput.trim() });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [replaceListUrl, searchInput, urlState.q]);

  const listQuery = useGrnsList({
    limit: PAGE_SIZE,
    offset,
    status: grnsListApiStatus(urlState.statusView),
    q: urlState.q || undefined,
    enabled: canManage,
  });

  React.useEffect(() => {
    const items = listQuery.data?.items;
    if (!items?.length) return;
    for (const grn of items) {
      seedGrnDetailQueryCache(queryClient, grn);
    }
  }, [listQuery.data?.items, queryClient]);

  if (!canManage) {
    return null;
  }

  return (
    <>
      <DashboardChrome
        title="GRN"
        actions={
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            onClick={() => router.push(BUYING_GRNS_NEW_ROUTE)}
          >
            + New GRN
          </Button>
        }
      />
      <GrnsScreen
        grns={listQuery.data?.items ?? []}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={listQuery.data?.total ?? 0}
        offset={listQuery.data?.offset ?? offset}
        limit={listQuery.data?.limit ?? PAGE_SIZE}
        onPageChange={(nextOffset) =>
          replaceListUrl({ page: Math.floor(nextOffset / PAGE_SIZE) + 1 })
        }
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: GrnsListStatusFilter) =>
          replaceListUrl({ statusView, page: 1 })
        }
        onPrefetchGrn={(grnId) => {
          if (queryClient.getQueryData(grnDetailQueryKey(grnId))) return;
          void queryClient.prefetchQuery({
            queryKey: grnDetailQueryKey(grnId),
            queryFn: () => getGrnById(grnId),
            staleTime: 60_000,
          });
        }}
      />
    </>
  );
}