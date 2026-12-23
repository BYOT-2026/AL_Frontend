"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { listFinalOrders } from "@/features/sales-order/api/sales-fulfillment";
import { FinalOrdersScreen } from "@/features/sales-order/components/final-orders-screen";
import {
  finalOrdersListUrlPatch,
  parseFinalOrdersListUrl,
} from "@/features/sales-order/model/final-orders-list-url";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

export function FinalOrdersPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const { isBootstrapping } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlState = React.useMemo(
    () => parseFinalOrdersListUrl(searchParams),
    [searchParams]
  );
  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + finalOrdersListUrlPatch(next));
    },
    [pathname, router, urlState]
  );
  const listQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("final-orders", "list"),
    page: urlState.page,
    listQuery: { limit: PAGE_SIZE },
    enabled: queriesEnabled,
    fetchPage: listFinalOrders,
  });

  if (isBootstrapping) return null;

  return (
    <>
      <DashboardChrome title="Final Order" />
      <FinalOrdersScreen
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
      />
    </>
  );
}
