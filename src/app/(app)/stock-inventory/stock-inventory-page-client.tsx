"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ListActiveDisabledStatusFilter } from "@/components/shared/list-active-disabled-status-filter";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { InventoryListScreen } from "@/features/inventory/components/inventory-list-screen";
import { useInventoryFacilityColumns } from "@/features/inventory/hooks/use-inventory-facility-columns";
import { listInventory } from "@/features/inventory/api/list-inventory";
import {
  canAccessStockAdjustmentsTab,
  canAccessStockTransfersTab,
  canCreateStockAdjustment,
  canCreateStockTransfer,
  showInventoryStockTabGroup,
} from "@/features/inventory/model/inventory-stock-permissions";
import {
  inventoryListApiStatus,
  inventoryPageUrlPatch,
  parseInventoryPageUrl,
  resolveInventoryPageTab,
  type InventoryListStatusView,
  type InventoryPageTab,
} from "@/features/inventory/model/inventory-page-url";
import { StockAdjustmentsListScreen } from "@/features/stock-adjustment/components/stock-adjustments-list-screen";
import { stockAdjustmentMatchesSearch } from "@/features/stock-adjustment/model/stock-adjustment-list-search";
import { listStockAdjustments } from "@/features/stock-adjustment/api/list-stock-adjustments";
import { StockTransfersListScreen } from "@/features/stock-transfer/components/stock-transfers-list-screen";
import { stockTransferMatchesSearch } from "@/features/stock-transfer/model/stock-transfer-list-search";
import { listStockTransfers } from "@/features/stock-transfer/api/list-stock-transfers";
import { listItems } from "@/features/item/api/list-items";
import { buildInventoryFacilityColumnsFromItems } from "@/lib/inventory/inventory-facility-columns";
import {
  mergeInventoryWithStockCatalog,
  mergedInventoryListTotal,
} from "@/lib/inventory/merge-inventory-catalog";
import { isApiError } from "@/lib/api/errors";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import {
  STOCK_INVENTORY_ADJUSTMENTS_NEW_ROUTE,
  STOCK_INVENTORY_TRANSFERS_NEW_ROUTE,
} from "@/lib/routes/master-routes";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

export function StockInventoryPageClient() {
  const { hasPermission, isBootstrapping } = useAuth();
  const canViewAdjustmentsTab = canAccessStockAdjustmentsTab(hasPermission);
  const canViewTransfersTab = canAccessStockTransfersTab(hasPermission);
  const showStockTabGroup = showInventoryStockTabGroup(hasPermission);
  const canCreateAdjustment = canCreateStockAdjustment(hasPermission);
  const canCreateTransfer = canCreateStockTransfer(hasPermission);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlState = React.useMemo(
    () => parseInventoryPageUrl(searchParams),
    [searchParams]
  );
  const activeTab = React.useMemo(
    () =>
      resolveInventoryPageTab(urlState, {
        canViewAdjustmentsTab,
        canViewTransfersTab,
      }),
    [canViewAdjustmentsTab, canViewTransfersTab, urlState]
  );
  const listApiStatus = inventoryListApiStatus(urlState.statusView);

  React.useEffect(() => {
    if (isBootstrapping) return;
    if (activeTab === urlState.tab) return;
    replacePageUrlRef.current({ tab: activeTab, page: 1 });
  }, [activeTab, isBootstrapping, urlState.tab]);

  const replacePageUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + inventoryPageUrlPatch(next));
    },
    [pathname, router, urlState]
  );

  const replacePageUrlRef = React.useRef(replacePageUrl);
  replacePageUrlRef.current = replacePageUrl;

  const onListSearchCommit = React.useCallback(
    (q: string) => replacePageUrl({ page: 1, q }),
    [replacePageUrl]
  );
  const onAdjustmentsSearchCommit = React.useCallback(
    (adjustmentsQ: string) => replacePageUrl({ page: 1, adjustmentsQ }),
    [replacePageUrl]
  );
  const onTransfersSearchCommit = React.useCallback(
    (transfersQ: string) => replacePageUrl({ page: 1, transfersQ }),
    [replacePageUrl]
  );

  const { searchInput: listSearchInput, setSearchInput: setListSearchInput } =
    useDebouncedListSearchQuery({
      urlQ: urlState.q,
      onCommit: onListSearchCommit,
    });
  const {
    searchInput: adjustmentsSearchInput,
    setSearchInput: setAdjustmentsSearchInput,
  } = useDebouncedListSearchQuery({
    urlQ: urlState.adjustmentsQ,
    onCommit: onAdjustmentsSearchCommit,
  });
  const {
    searchInput: transfersSearchInput,
    setSearchInput: setTransfersSearchInput,
  } = useDebouncedListSearchQuery({
    urlQ: urlState.transfersQ,
    onCommit: onTransfersSearchCommit,
  });

  const canListFacilitiesMaster = hasPermission("facilities.manage");
  const facilityColumnsQuery = useInventoryFacilityColumns({
    enabled: activeTab === "list" && canListFacilitiesMaster,
  });

  const inventoryQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("inventory", "list"),
    page: urlState.page,
    listQuery: {
      limit: PAGE_SIZE,
      status: listApiStatus,
      q: urlState.q || undefined,
    },
    enabled: activeTab === "list",
    fetchPage: listInventory,
  });

  const adjustmentsQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("stock-adjustments", "list"),
    page: urlState.page,
    listQuery: { limit: PAGE_SIZE },
    enabled: canViewAdjustmentsTab && activeTab === "adjustments",
    fetchPage: listStockAdjustments,
  });

  const transfersQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("stock-transfers", "list"),
    page: urlState.page,
    listQuery: { limit: PAGE_SIZE },
    enabled: canViewTransfersTab && activeTab === "transfers",
    fetchPage: listStockTransfers,
  });

  const onTabChange = React.useCallback(
    (value: string) => {
      let tab: InventoryPageTab = "list";
      if (value === "adjustments") tab = "adjustments";
      else if (value === "transfers") tab = "transfers";
      if (tab === "adjustments" && !canViewAdjustmentsTab) return;
      if (tab === "transfers" && !canViewTransfersTab) return;
      replacePageUrl({ tab, page: 1 });
    },
    [canViewAdjustmentsTab, canViewTransfersTab, replacePageUrl]
  );

  const listSearchActive = urlState.q.trim().length > 0;
  const adjustmentsSearchActive = urlState.adjustmentsQ.trim().length > 0;
  const transfersSearchActive = urlState.transfersQ.trim().length > 0;

  const listAccessDenied =
    isApiError(inventoryQuery.error) &&
    inventoryQuery.error.category === "authorization";

  const stockCatalogQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("items", "list", "stock-catalog"),
    page: urlState.page,
    listQuery: {
      limit: PAGE_SIZE,
      status: listApiStatus,
      q: urlState.q || undefined,
      is_stock_item: true,
    },
    enabled:
      activeTab === "list" && inventoryQuery.isSuccess && !listAccessDenied,
    fetchPage: listItems,
  });

  const mergedInventoryItems = React.useMemo(
    () =>
      mergeInventoryWithStockCatalog(
        inventoryQuery.presentation.items,
        stockCatalogQuery.presentation.items
      ),
    [inventoryQuery.presentation.items, stockCatalogQuery.presentation.items]
  );

  const listTotal = React.useMemo(
    () =>
      mergedInventoryListTotal(
        inventoryQuery.presentation.total,
        stockCatalogQuery.presentation.total,
        mergedInventoryItems.length
      ),
    [
      inventoryQuery.presentation.total,
      mergedInventoryItems.length,
      stockCatalogQuery.presentation.total,
    ]
  );

  const listResultSummary = React.useMemo(() => {
    return listSearchActive
      ? `${listTotal} matching row${listTotal === 1 ? "" : "s"}`
      : `${listTotal} row${listTotal === 1 ? "" : "s"}`;
  }, [listSearchActive, listTotal]);

  const facilityColumns = React.useMemo(() => {
    if (facilityColumnsQuery.columns.length > 0) {
      return facilityColumnsQuery.columns;
    }
    return buildInventoryFacilityColumnsFromItems(mergedInventoryItems);
  }, [facilityColumnsQuery.columns, mergedInventoryItems]);

  const adjustmentsOffset = adjustmentsQuery.presentation.offset;
  const adjustmentsLimit = adjustmentsQuery.presentation.limit;
  const adjustmentsTotal = adjustmentsQuery.presentation.total;

  const filteredAdjustments = React.useMemo(() => {
    const items = adjustmentsQuery.presentation.items;
    if (!adjustmentsSearchActive) return items;
    return items.filter((row, index) =>
      stockAdjustmentMatchesSearch(row, urlState.adjustmentsQ, {
        listContext: {
          offset: adjustmentsOffset,
          index,
          total: adjustmentsTotal,
        },
      })
    );
  }, [
    adjustmentsOffset,
    adjustmentsQuery.presentation.items,
    adjustmentsSearchActive,
    adjustmentsTotal,
    urlState.adjustmentsQ,
  ]);

  const adjustmentsResultSummary = React.useMemo(() => {
    if (adjustmentsSearchActive) {
      const count = filteredAdjustments.length;
      return `${count} matching adjustment${count === 1 ? "" : "s"} on this page`;
    }
    return `${adjustmentsTotal} adjustment${adjustmentsTotal === 1 ? "" : "s"}`;
  }, [
    adjustmentsSearchActive,
    adjustmentsTotal,
    filteredAdjustments.length,
  ]);

  const transfersOffset = transfersQuery.presentation.offset;
  const transfersLimit = transfersQuery.presentation.limit;
  const transfersTotal = transfersQuery.presentation.total;

  const filteredTransfers = React.useMemo(() => {
    const items = transfersQuery.presentation.items;
    if (!transfersSearchActive) return items;
    return items.filter((row, index) =>
      stockTransferMatchesSearch(row, urlState.transfersQ, {
        listContext: {
          offset: transfersOffset,
          index,
          total: transfersTotal,
        },
      })
    );
  }, [
    transfersOffset,
    transfersQuery.presentation.items,
    transfersSearchActive,
    transfersTotal,
    urlState.transfersQ,
  ]);

  const transfersResultSummary = React.useMemo(() => {
    if (transfersSearchActive) {
      const count = filteredTransfers.length;
      return `${count} matching transfer${count === 1 ? "" : "s"} on this page`;
    }
    return `${transfersTotal} transfer${transfersTotal === 1 ? "" : "s"}`;
  }, [filteredTransfers.length, transfersSearchActive, transfersTotal]);

  const headerActions = React.useMemo(() => {
    if (activeTab === "adjustments" && canCreateAdjustment) {
      return (
        <Button
          type="button"
          size="sm"
          variant="saveSubmit"
          onClick={() => router.push(STOCK_INVENTORY_ADJUSTMENTS_NEW_ROUTE)}
        >
          + New Adjustment
        </Button>
      );
    }
    if (activeTab === "transfers" && canCreateTransfer) {
      return (
        <Button
          type="button"
          size="sm"
          variant="saveSubmit"
          onClick={() => router.push(STOCK_INVENTORY_TRANSFERS_NEW_ROUTE)}
        >
          + New Transfer
        </Button>
      );
    }
    return undefined;
  }, [activeTab, canCreateAdjustment, canCreateTransfer, router]);

  const inventoryListTabContent = (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <ListSearchInput
            className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
            placeholder="search list..."
            aria-label="Search inventory list"
            value={listSearchInput}
            onChange={(event) => setListSearchInput(event.target.value)}
          />
          <ListActiveDisabledStatusFilter
            value={urlState.statusView}
            onValueChange={(statusView: InventoryListStatusView) =>
              replacePageUrl({ statusView, page: 1 })
            }
            aria-label="Filter inventory by status"
          />
        </div>
        <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
          {listResultSummary}
        </p>
      </div>
      <InventoryListScreen
        facilityColumns={facilityColumns}
        facilitiesLoading={
          facilityColumnsQuery.isLoading && facilityColumns.length === 0
        }
        items={mergedInventoryItems}
        searchActive={listSearchActive}
        statusFilterActive={urlState.statusView !== "all"}
        isLoading={
          inventoryQuery.isLoading ||
          (mergedInventoryItems.length === 0 && stockCatalogQuery.isLoading)
        }
        accessDenied={listAccessDenied}
        accessDeniedMessage={userFacingApiMessage(inventoryQuery.error)}
        isError={inventoryQuery.isError && !listAccessDenied}
        errorMessage={userFacingApiMessage(inventoryQuery.error)}
        onRetry={() => {
          void inventoryQuery.refetch();
        }}
        total={listTotal}
        offset={inventoryQuery.presentation.offset}
        limit={inventoryQuery.presentation.limit}
        onPageChange={(nextOffset) =>
          replacePageUrl({ page: inventoryQuery.pageFromNextOffset(nextOffset) })
        }
      />
    </>
  );

  if (isBootstrapping) {
    return null;
  }

  return (
    <>
      <DashboardChrome actions={headerActions} />
      <PageContainer>
        <ContentArea className="gap-6">
          {showStockTabGroup ? (
            <Tabs
              value={activeTab}
              onValueChange={onTabChange}
              className="flex w-full min-w-0 flex-col gap-4"
            >
              <TabsList variant="line" className="w-fit">
                <TabsTrigger value="list">List</TabsTrigger>
                {canViewAdjustmentsTab ? (
                  <TabsTrigger value="adjustments">Adjustments</TabsTrigger>
                ) : null}
                {canViewTransfersTab ? (
                  <TabsTrigger value="transfers">Transfers</TabsTrigger>
                ) : null}
              </TabsList>

              <TabsContent
                value="list"
                className="mt-0 flex min-w-0 flex-col gap-4"
              >
                {inventoryListTabContent}
              </TabsContent>

            {canViewAdjustmentsTab ? (
              <TabsContent
                value="adjustments"
                className="mt-0 flex min-w-0 flex-col gap-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <ListSearchInput
                    className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
                    placeholder="search adjustments..."
                    aria-label="Search adjustments"
                    value={adjustmentsSearchInput}
                    onChange={(event) =>
                      setAdjustmentsSearchInput(event.target.value)
                    }
                  />
                  <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
                    {adjustmentsResultSummary}
                  </p>
                </div>
                <StockAdjustmentsListScreen
                  embedded
                  adjustments={filteredAdjustments}
                  searchActive={adjustmentsSearchActive}
                  isLoading={adjustmentsQuery.isLoading}
                  isError={adjustmentsQuery.isError}
                  errorMessage={userFacingApiMessage(adjustmentsQuery.error)}
                  onRetry={() => void adjustmentsQuery.refetch()}
                  total={adjustmentsQuery.presentation.total}
                  offset={adjustmentsQuery.presentation.offset}
                  limit={adjustmentsQuery.presentation.limit}
                  onPageChange={(nextOffset) =>
                    replacePageUrl({
                      page: adjustmentsQuery.pageFromNextOffset(nextOffset),
                    })
                  }
                />
              </TabsContent>
            ) : null}

            {canViewTransfersTab ? (
              <TabsContent
                value="transfers"
                className="mt-0 flex min-w-0 flex-col gap-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <ListSearchInput
                    className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
                    placeholder="search transfers..."
                    aria-label="Search transfers"
                    value={transfersSearchInput}
                    onChange={(event) =>
                      setTransfersSearchInput(event.target.value)
                    }
                  />
                  <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
                    {transfersResultSummary}
                  </p>
                </div>
                <StockTransfersListScreen
                  embedded
                  transfers={filteredTransfers}
                  searchActive={transfersSearchActive}
                  isLoading={transfersQuery.isLoading}
                  isError={transfersQuery.isError}
                  errorMessage={userFacingApiMessage(transfersQuery.error)}
                  onRetry={() => void transfersQuery.refetch()}
                  total={transfersQuery.presentation.total}
                  offset={transfersQuery.presentation.offset}
                  limit={transfersQuery.presentation.limit}
                  onPageChange={(nextOffset) =>
                    replacePageUrl({
                      page: transfersQuery.pageFromNextOffset(nextOffset),
                    })
                  }
                />
              </TabsContent>
            ) : null}
            </Tabs>
          ) : (
            <div className="flex w-full min-w-0 flex-col gap-4">
              {inventoryListTabContent}
            </div>
          )}
        </ContentArea>
      </PageContainer>
    </>
  );
}