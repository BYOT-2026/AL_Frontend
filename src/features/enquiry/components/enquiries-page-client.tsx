"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { getEnquiryById } from "@/features/enquiry/api/get-enquiry";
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
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { CRM_ENQUIRIES_NEW_ROUTE } from "@/lib/routes/master-routes";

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

  const listQuery = useEnquiriesList({
    limit: PAGE_SIZE,
    offset,
    status: listStatus,
    q: urlState.q || undefined,
    enabled: queriesEnabled,
  });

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
            onClick={() => router.push(CRM_ENQUIRIES_NEW_ROUTE)}
          >
            + New Enquiry
          </Button>
        }
      />
      <PageContainer>
        <ContentArea className="gap-6">
          <EnquiriesScreen
            enquiries={listQuery.data?.items ?? []}
            searchQuery={searchInput}
            onSearchQueryChange={setSearchInput}
            isLoading={listQuery.isLoading}
            isError={listQuery.isError}
            errorMessage={userFacingApiMessage(listQuery.error)}
            onRetry={() => void listQuery.refetch()}
            total={listQuery.data?.total ?? 0}
            offset={listQuery.data?.offset ?? offset}
            limit={listQuery.data?.limit ?? PAGE_SIZE}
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