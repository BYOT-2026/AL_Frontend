"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { listQuotations } from "@/features/quotation/api/list-quotations";
import { QuotationsScreen } from "@/features/quotation/components/quotations-screen";
import { useQuotationListEnquiryLookups } from "@/features/quotation/hooks/use-quotation-list-enquiry-lookups";
import {
  parseQuotationsListUrl,
  quotationsListUrlPatch,
} from "@/features/quotation/model/quotations-list-url";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { SELLING_QUOTATIONS_NEW_ROUTE } from "@/lib/routes/master-routes";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

export function QuotationsPageClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queriesEnabled = useAuthenticatedQueriesEnabled();

  const urlState = React.useMemo(
    () => parseQuotationsListUrl(searchParams),
    [searchParams]
  );

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + quotationsListUrlPatch(next));
    },
    [pathname, router, urlState]
  );

  const listQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("quotations", "list"),
    page: urlState.page,
    listQuery: { limit: PAGE_SIZE },
    enabled: queriesEnabled,
    fetchPage: listQuotations,
  });

  const enquiryLookupByReferenceId = useQuotationListEnquiryLookups(
    listQuery.presentation.items,
    queriesEnabled && !listQuery.error
  );

  return (
    <>
      <DashboardChrome
        title="Sales Quotation"
        actions={
          <Button
            type="button"
            variant="saveSubmit"
            size="sm"
            onClick={() => router.push(SELLING_QUOTATIONS_NEW_ROUTE)}
          >
            + New Quotation
          </Button>
        }
      />
      <PageContainer>
        <ContentArea className="gap-6">
          <QuotationsScreen
            items={listQuery.presentation.items}
            enquiryLookupByReferenceId={enquiryLookupByReferenceId}
            total={listQuery.presentation.total}
            offset={listQuery.presentation.offset}
            limit={listQuery.presentation.limit}
            isLoading={listQuery.isLoading}
            error={listQuery.error}
            onRetry={() => void listQuery.refetch()}
            onPageChange={(nextOffset) =>
              replaceListUrl({ page: listQuery.pageFromNextOffset(nextOffset) })
            }
          />
        </ContentArea>
      </PageContainer>
    </>
  );
}