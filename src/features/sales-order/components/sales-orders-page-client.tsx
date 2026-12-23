"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { listSalesOrders } from "@/features/sales-order/api/list-sales-orders";
import { SalesOrdersScreen } from "@/features/sales-order/components/sales-orders-screen";
import {
  parseSalesOrdersListUrl,
  salesOrdersListUrlPatch,
} from "@/features/sales-order/model/sales-orders-list-url";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";
import { SELLING_SALES_ORDERS_NEW_ROUTE } from "@/lib/routes/master-routes";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

export function SalesOrdersPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const { isBootstrapping } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlState = React.useMemo(
    () => parseSalesOrdersListUrl(searchParams),
    [searchParams]
  );

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + salesOrdersListUrlPatch(next));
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

  const listQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("sales-orders", "list"),
    page: urlState.page,
    listQuery: {
      limit: PAGE_SIZE,
      q: urlState.q.trim() || undefined,
    },
    enabled: queriesEnabled,
    fetchPage: listSalesOrders,
  });

  if (isBootstrapping) {
    return null;
  }

  return (
    <>
      <DashboardChrome
        title="Sales Order"
        actions={
          <Button
            type="button"
            variant="saveSubmit"
            size="sm"
            onClick={() => router.push(SELLING_SALES_ORDERS_NEW_ROUTE)}
          >
            + New sales order
          </Button>
        }
      />
      <SalesOrdersScreen
        items={listQuery.presentation.items}
        total={listQuery.presentation.total}
        offset={listQuery.presentation.offset}
        limit={listQuery.presentation.limit}
        isLoading={listQuery.isLoading}
        isError={Boolean(listQuery.error)}
        errorMessage={listQuery.error?.message}
        onRetry={() => void listQuery.refetch()}
        onPageChange={(nextOffset) =>
          replaceListUrl({
            page: listQuery.pageFromNextOffset(nextOffset),
          })
        }
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
      />
    </>
  );
}
