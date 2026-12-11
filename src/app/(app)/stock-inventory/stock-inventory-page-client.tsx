"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { ListActiveDisabledStatusFilter } from "@/components/shared/list-active-disabled-status-filter";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { InventoryListScreen } from "@/features/inventory/components/inventory-list-screen";
import { useInventoryFacilityColumns } from "@/features/inventory/hooks/use-inventory-facility-columns";
import { useInventoryList } from "@/features/inventory/hooks/use-inventory-list";
import {
  canAccessStockAdjustmentsTab,
  canAccessStockTransfersTab,
  canCreateStockAdjustment,
  canCreateStockTransfer,
  showInventoryStockTabGroup,
} from "@/features/inventory/model/inventory-stock-permissions";
import {
  inventoryListApiStatus,
  inventoryListOffset,
  inventoryPageUrlPatch,
  parseInventoryPageUrl,
  resolveInventoryPageTab,
  type InventoryListStatusView,
  type InventoryPageTab,
} from "@/features/inventory/model/inventory-page-url";
import { useItemsList } from "@/features/item/hooks/use-items-list";
import { CreateStockAdjustmentDialog } from "@/features/stock-adjustment/components/create-stock-adjustment-dialog";
import { StockAdjustmentsListScreen } from "@/features/stock-adjustment/components/stock-adjustments-list-screen";
import { stockAdjustmentMatchesSearch } from "@/features/stock-adjustment/model/stock-adjustment-list-search";
import type { StockAdjustmentBatchResult } from "@/features/stock-adjustment/api/create-stock-adjustments-batch";
import { useCreateStockAdjustmentsBatch } from "@/features/stock-adjustment/hooks/use-create-stock-adjustments-batch";
import { useStockAdjustmentsList } from "@/features/stock-adjustment/hooks/use-stock-adjustments-list";
import { CreateStockTransferDialog } from "@/features/stock-transfer/components/create-stock-transfer-dialog";
import type { StockTransferBatchResult } from "@/features/stock-transfer/api/create-stock-transfers-batch";
import { StockTransfersListScreen } from "@/features/stock-transfer/components/stock-transfers-list-screen";
import { useCreateStockTransfersBatch } from "@/features/stock-transfer/hooks/use-create-stock-transfers-batch";
import { stockTransferMatchesSearch } from "@/features/stock-transfer/model/stock-transfer-list-search";
import { useStockTransfersList } from "@/features/stock-transfer/hooks/use-stock-transfers-list";
import { buildInventoryFacilityColumnsFromItems } from "@/lib/inventory/inventory-facility-columns";
import {
  mergeInventoryWithStockCatalog,
  mergedInventoryListTotal,
} from "@/lib/inventory/merge-inventory-catalog";
import { isApiError } from "@/lib/api/errors";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { clearStockAdjustmentDraft } from "@/features/stock-adjustment/lib/stock-adjustment-draft-session";
import { clearStockTransferDraft } from "@/features/stock-transfer/lib/stock-transfer-draft-session";
const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 350;

export function StockInventoryPageClient() {
  const { hasPermission, isBootstrapping } = useAuth();
  const canViewAdjustmentsTab = canAccessStockAdjustmentsTab(hasPermission);
  const canViewTransfersTab = canAccessStockTransfersTab(hasPermission);
  const showStockTabGroup = showInventoryStockTabGroup(hasPermission);
  const canCreateAdjustment = canCreateStockAdjustment(hasPermission);
  const canCreateTransfer = canCreateStockTransfer(hasPermission);
  const createAdjustmentsBatch = useCreateStockAdjustmentsBatch();
  const createTransfersBatch = useCreateStockTransfersBatch();
  const [adjustmentDialogOpen, setAdjustmentDialogOpen] = React.useState(false);
  const [transferDialogOpen, setTransferDialogOpen] = React.useState(false);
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
  const offset = inventoryListOffset(urlState.page, PAGE_SIZE);
  const listApiStatus = inventoryListApiStatus(urlState.statusView);

  const [listSearchInput, setListSearchInput] = React.useState(urlState.q);
  const [adjustmentsSearchInput, setAdjustmentsSearchInput] = React.useState(
    urlState.adjustmentsQ
  );
  const [transfersSearchInput, setTransfersSearchInput] = React.useState(
    urlState.transfersQ
  );

  React.useEffect(() => {
    if (isBootstrapping) return;
    if (activeTab === urlState.tab) return;
    replacePageUrlRef.current({ tab: activeTab, page: 1 });
  }, [activeTab, isBootstrapping, urlState.tab]);

  React.useEffect(() => {
    setListSearchInput(urlState.q);
  }, [urlState.q]);

  React.useEffect(() => {
    setAdjustmentsSearchInput(urlState.adjustmentsQ);
  }, [urlState.adjustmentsQ]);

  React.useEffect(() => {
    setTransfersSearchInput(urlState.transfersQ);
  }, [urlState.transfersQ]);

  const replacePageUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + inventoryPageUrlPatch(next));
    },
    [pathname, router, urlState]
  );

  const replacePageUrlRef = React.useRef(replacePageUrl);
  replacePageUrlRef.current = replacePageUrl;

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = listSearchInput.trim();
      if (trimmed === urlState.q.trim()) return;
      replacePageUrl({ page: 1, q: trimmed });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [listSearchInput, replacePageUrl, urlState.q]);

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = adjustmentsSearchInput.trim();
      if (trimmed === urlState.adjustmentsQ.trim()) return;
      replacePageUrl({ page: 1, adjustmentsQ: trimmed });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [adjustmentsSearchInput, replacePageUrl, urlState.adjustmentsQ]);

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = transfersSearchInput.trim();
      if (trimmed === urlState.transfersQ.trim()) return;
      replacePageUrl({ page: 1, transfersQ: trimmed });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [transfersSearchInput, replacePageUrl, urlState.transfersQ]);

  const canListFacilitiesMaster = hasPermission("facilities.manage");
  const facilityColumnsQuery = useInventoryFacilityColumns({
    enabled: activeTab === "list" && canListFacilitiesMaster,
  });

  const inventoryQuery = useInventoryList({
    limit: PAGE_SIZE,
    offset,
    status: listApiStatus,
    q: urlState.q || undefined,
    enabled: activeTab === "list",
  });

  const adjustmentsQuery = useStockAdjustmentsList({
    limit: PAGE_SIZE,
    offset,
    enabled: canViewAdjustmentsTab && activeTab === "adjustments",
  });

  const transfersQuery = useStockTransfersList({
    limit: PAGE_SIZE,
    offset,
    enabled: canViewTransfersTab && activeTab === "transfers",
  });

  const stockWriteDialogOpen = adjustmentDialogOpen || transferDialogOpen;

  const stockWriteInventoryQuery = useInventoryList({
    limit: 100,
    offset: 0,
    enabled: stockWriteDialogOpen,
  });

  const stockWriteCatalogQuery = useItemsList({
    limit: 100,
    offset: 0,
    is_stock_item: true,
    enabled:
      stockWriteDialogOpen &&
      stockWriteInventoryQuery.isSuccess &&
      !stockWriteInventoryQuery.isError,
  });

  const stockWriteInventoryItems = React.useMemo(
    () =>
      mergeInventoryWithStockCatalog(
        stockWriteInventoryQuery.data?.items ?? [],
        stockWriteCatalogQuery.data?.items ?? []
      ),
    [
      stockWriteInventoryQuery.data?.items,
      stockWriteCatalogQuery.data?.items,
    ]
  );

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

  const stockCatalogQuery = useItemsList({
    limit: PAGE_SIZE,
    offset,
    status: listApiStatus,
    q: urlState.q || undefined,
    is_stock_item: true,
    enabled:
      activeTab === "list" && inventoryQuery.isSuccess && !listAccessDenied,
  });

  const listItems = React.useMemo(
    () =>
      mergeInventoryWithStockCatalog(
        inventoryQuery.data?.items ?? [],
        stockCatalogQuery.data?.items ?? []
      ),
    [inventoryQuery.data?.items, stockCatalogQuery.data?.items]
  );

  const listTotal = React.useMemo(
    () =>
      mergedInventoryListTotal(
        inventoryQuery.data?.total ?? 0,
        stockCatalogQuery.data?.total ?? 0,
        listItems.length
      ),
    [
      inventoryQuery.data?.total,
      listItems.length,
      stockCatalogQuery.data?.total,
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
    return buildInventoryFacilityColumnsFromItems(listItems);
  }, [facilityColumnsQuery.columns, listItems]);

  const adjustmentsOffset = adjustmentsQuery.data?.offset ?? offset;
  const adjustmentsLimit = adjustmentsQuery.data?.limit ?? PAGE_SIZE;
  const adjustmentsTotal = adjustmentsQuery.data?.total ?? 0;

  const filteredAdjustments = React.useMemo(() => {
    const items = adjustmentsQuery.data?.items ?? [];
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
    adjustmentsQuery.data?.items,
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

  const transfersOffset = transfersQuery.data?.offset ?? offset;
  const transfersLimit = transfersQuery.data?.limit ?? PAGE_SIZE;
  const transfersTotal = transfersQuery.data?.total ?? 0;

  const filteredTransfers = React.useMemo(() => {
    const items = transfersQuery.data?.items ?? [];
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
    transfersQuery.data?.items,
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
          onClick={() => setAdjustmentDialogOpen(true)}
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
          onClick={() => setTransferDialogOpen(true)}
        >
          + New Transfer
        </Button>
      );
    }
    return undefined;
  }, [activeTab, canCreateAdjustment, canCreateTransfer]);

  const handleBatchComplete = React.useCallback(
    (results: StockAdjustmentBatchResult[]) => {
      const successCount = results.filter((row) => row.kind === "success").length;
      const errorCount = results.filter((row) => row.kind === "error").length;
      if (successCount > 0 && errorCount === 0) {
        toast.success(
          successCount === 1
            ? "Adjustment created"
            : `${successCount} adjustments created`
        );
        clearStockAdjustmentDraft();
        setAdjustmentDialogOpen(false);
        replacePageUrl({ tab: "adjustments", page: 1 });
        return;
      }
      if (successCount > 0 && errorCount > 0) {
        toast.warning(
          `${successCount} saved, ${errorCount} failed. Fix the rows marked below and save again.`
        );
        return;
      }
      if (errorCount > 0) {
        toast.error(
          errorCount === 1
            ? "Adjustment failed"
            : `${errorCount} adjustments failed`
        );
      }
    },
    [replacePageUrl]
  );

  const handleTransferBatchComplete = React.useCallback(
    (results: StockTransferBatchResult[]) => {
      const successCount = results.filter((row) => row.kind === "success").length;
      const errorCount = results.filter((row) => row.kind === "error").length;
      if (successCount > 0 && errorCount === 0) {
        toast.success(
          successCount === 1
            ? "Transfer created"
            : `${successCount} transfers created`
        );
        clearStockTransferDraft();
        setTransferDialogOpen(false);
        replacePageUrl({ tab: "transfers", page: 1 });
        return;
      }
      if (successCount > 0 && errorCount > 0) {
        toast.warning(
          `${successCount} saved, ${errorCount} failed. Fix the rows marked below and save again.`
        );
        return;
      }
      if (errorCount > 0) {
        toast.error(
          errorCount === 1
            ? "Transfer failed"
            : `${errorCount} transfers failed`
        );
      }
    },
    [replacePageUrl]
  );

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
        items={listItems}
        searchActive={listSearchActive}
        statusFilterActive={urlState.statusView !== "all"}
        isLoading={
          inventoryQuery.isLoading ||
          (listItems.length === 0 && stockCatalogQuery.isLoading)
        }
        accessDenied={listAccessDenied}
        accessDeniedMessage={userFacingApiMessage(inventoryQuery.error)}
        isError={inventoryQuery.isError && !listAccessDenied}
        errorMessage={userFacingApiMessage(inventoryQuery.error)}
        onRetry={() => {
          void inventoryQuery.refetch();
        }}
        total={listTotal}
        offset={inventoryQuery.data?.offset ?? offset}
        limit={inventoryQuery.data?.limit ?? PAGE_SIZE}
        onPageChange={(nextOffset) =>
          replacePageUrl({
            page: Math.floor(nextOffset / PAGE_SIZE) + 1,
          })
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
      {canCreateAdjustment ? (
        <CreateStockAdjustmentDialog
          open={adjustmentDialogOpen}
          onOpenChange={setAdjustmentDialogOpen}
          inventoryItems={stockWriteInventoryItems}
          inventoryLoading={
            stockWriteInventoryQuery.isLoading ||
            (stockWriteInventoryItems.length === 0 &&
              stockWriteCatalogQuery.isLoading)
          }
          isSubmitting={createAdjustmentsBatch.isPending}
          onSubmitBatch={async ({ entries }) =>
            createAdjustmentsBatch.mutateAsync({ entries })
          }
          onBatchComplete={handleBatchComplete}
        />
      ) : null}
      {canCreateTransfer ? (
        <CreateStockTransferDialog
          open={transferDialogOpen}
          onOpenChange={setTransferDialogOpen}
          inventoryItems={stockWriteInventoryItems}
          inventoryLoading={
            stockWriteInventoryQuery.isLoading ||
            (stockWriteInventoryItems.length === 0 &&
              stockWriteCatalogQuery.isLoading)
          }
          isSubmitting={createTransfersBatch.isPending}
          onSubmitBatch={async ({ entries }) =>
            createTransfersBatch.mutateAsync({ entries })
          }
          onBatchComplete={handleTransferBatchComplete}
        />
      ) : null}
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
                  total={adjustmentsQuery.data?.total ?? 0}
                  offset={adjustmentsQuery.data?.offset ?? offset}
                  limit={adjustmentsQuery.data?.limit ?? PAGE_SIZE}
                  onPageChange={(nextOffset) =>
                    replacePageUrl({
                      page: Math.floor(nextOffset / PAGE_SIZE) + 1,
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
                  total={transfersQuery.data?.total ?? 0}
                  offset={transfersQuery.data?.offset ?? offset}
                  limit={transfersQuery.data?.limit ?? PAGE_SIZE}
                  onPageChange={(nextOffset) =>
                    replacePageUrl({
                      page: Math.floor(nextOffset / PAGE_SIZE) + 1,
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