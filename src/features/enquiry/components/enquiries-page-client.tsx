"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { getEnquiryById } from "@/features/enquiry/api/get-enquiry";
import { listEnquiriesForSearchScan } from "@/features/enquiry/api/list-enquiries";
import { EnquiriesScreen } from "@/features/enquiry/components/enquiries-screen";
import { useEnquiriesList } from "@/features/enquiry/hooks/use-enquiries-list";
import { enquiryDetailQueryKey } from "@/features/enquiry/lib/enquiry-query-cache";
import {
  enquiriesListApiStatus,
  enquiriesListOffset,
  enquiriesListUrlPatch,
  parseEnquiriesListUrl,
  type EnquiriesListStatusFilter,
} from "@/features/enquiry/model/enquiries-list-url";
import { enquiryMatchesListSearch } from "@/features/enquiry/model/enquiry-list-search";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { crmEnquiriesNewDraftRoute } from "@/lib/routes/master-routes";

const PAGE_SIZE = 50;

export function EnquiriesPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlState = React.useMemo(
    () => parseEnquiriesListUrl(searchParams),
    [searchParams]
  );
  const committedQ = urlState.q.trim();
  const searchActive = committedQ.length > 0;
  const offset = enquiriesListOffset(urlState.page, PAGE_SIZE);

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + enquiriesListUrlPatch(next));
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

  const listStatus = enquiriesListApiStatus(urlState.statusView);

  const browseQuery = useEnquiriesList({
    limit: PAGE_SIZE,
    offset,
    status: listStatus,
    enabled: queriesEnabled && !searchActive,
  });

  const searchScanQuery = useQuery({
    queryKey: createQueryKey("enquiry-orders", "list-search-scan", {
      status: listStatus,
    }),
    enabled: queriesEnabled && searchActive,
    queryFn: () => listEnquiriesForSearchScan({ status: listStatus }),
  });

  const listQuery = searchActive ? searchScanQuery : browseQuery;

  const listPresentation = React.useMemo(() => {
    const items = listQuery.data?.items ?? [];
    if (!searchActive) {
      return {
        enquiries: items,
        total: listQuery.data?.total ?? 0,
        offset: listQuery.data?.offset ?? offset,
        limit: listQuery.data?.limit ?? PAGE_SIZE,
      };
    }
    const filtered = items.filter((row) =>
      enquiryMatchesListSearch(row, committedQ)
    );
    const pageOffset = enquiriesListOffset(urlState.page, PAGE_SIZE);
    return {
      enquiries: filtered.slice(pageOffset, pageOffset + PAGE_SIZE),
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

  const prefetchEnquiry = React.useCallback(
    (enquiryId: string) => {
      void queryClient.prefetchQuery({
        queryKey: enquiryDetailQueryKey(enquiryId),
        queryFn: () => getEnquiryById(enquiryId),
      });
    },
    [queryClient]
  );

  const onStatusViewChange = React.useCallback(
    (statusView: EnquiriesListStatusFilter) => {
      replaceListUrl({ statusView, page: 1 });
    },
    [replaceListUrl]
  );

  return (
    <>
      <DashboardChrome
        title="Enquiries"
        actions={
          <Button
            type="button"
            variant="saveSubmit"
            size="sm"
            onClick={() =>
              router.push(crmEnquiriesNewDraftRoute(crypto.randomUUID()))
            }
          >
            + New Enquiry
          </Button>
        }
      />
      <PageContainer>
        <ContentArea className="gap-6">
          <EnquiriesScreen
            enquiries={listPresentation.enquiries}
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
              const nextPage = Math.floor(nextOffset / PAGE_SIZE) + 1;
              replaceListUrl({ page: nextPage });
            }}
            statusView={urlState.statusView}
            onStatusViewChange={onStatusViewChange}
            onPrefetchEnquiry={prefetchEnquiry}
          />
        </ContentArea>
      </PageContainer>
    </>
  );
}