"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { GrnsScreen } from "@/features/grn/components/grns-screen";
import { listGrns, listGrnsForSearchScan } from "@/features/grn/api/list-grns";
import { getGrnById } from "@/features/grn/api/get-grn";
import {
  grnDetailQueryKey,
  seedGrnDetailQueryCache,
} from "@/features/grn/lib/grn-detail-query-cache";
import { grnMatchesListSearch } from "@/features/grn/model/grn-list-search";
import {
  grnsListApiStatus,
  grnsListOffset,
  grnsListUrlPatch,
  parseGrnsListUrl,
  type GrnsListStatusFilter,
} from "@/features/grn/model/grns-list-url";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { ERP_LIST_PAGE_SIZE, listOffsetFromPage } from "@/lib/list-pagination";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { BUYING_GRNS_NEW_ROUTE } from "@/lib/routes/master-routes";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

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
  const committedQ = urlState.q.trim();
  const searchActive = committedQ.length > 0;

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + grnsListUrlPatch(next));
    },
    [pathname, router, urlState]
  );

  const onSearchCommit = React.useCallback(
    (q: string) => replaceListUrl({ page: 1, q }),
    [replaceListUrl]
  );

  const { searchInput, setSearchInput } = useDebouncedListSearchQuery({
    urlQ: urlState.q,
    onCommit: onSearchCommit,
  });

  const listStatus = grnsListApiStatus(urlState.statusView);

  const searchOffset = listOffsetFromPage(urlState.page, PAGE_SIZE);

  const browseQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("grns", "list"),
    page: urlState.page,
    listQuery: { limit: PAGE_SIZE, status: listStatus },
    enabled: canManage && !searchActive,
    fetchPage: listGrns,
  });

  const searchScanQuery = useQuery({
    queryKey: createQueryKey("grns", "list-search-scan", { status: listStatus }),
    enabled: canManage && searchActive,
    queryFn: () => listGrnsForSearchScan({ status: listStatus }),
  });

  const listQuery = searchActive ? searchScanQuery : browseQuery;
  const offset = searchActive ? searchOffset : browseQuery.browseOffset;

  const listPresentation = React.useMemo(() => {
    const items = listQuery.data?.items ?? [];
    if (!searchActive) {
      return {
        grns: items,
        total: listQuery.data?.total ?? 0,
        offset: listQuery.data?.offset ?? offset,
        limit: listQuery.data?.limit ?? PAGE_SIZE,
      };
    }
    const filtered = items.filter((grn) => grnMatchesListSearch(grn, committedQ));
    const pageOffset = grnsListOffset(urlState.page, PAGE_SIZE);
    return {
      grns: filtered.slice(pageOffset, pageOffset + PAGE_SIZE),
      total: filtered.length,
      offset: pageOffset,
      limit: PAGE_SIZE,
    };
  }, [
    committedQ,
    listQuery.data?.items,
    listQuery.data?.limit,
    listQuery.data?.offset,
    listQuery.data?.total,
    offset,
    searchActive,
    urlState.page,
  ]);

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
        grns={listPresentation.grns}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={listPresentation.total}
        offset={listPresentation.offset}
        limit={listPresentation.limit}
        onPageChange={(nextOffset) => {
          const page = searchActive
            ? Math.floor(nextOffset / PAGE_SIZE) + 1
            : browseQuery.pageFromNextOffset(nextOffset);
          replaceListUrl({ page });
        }}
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