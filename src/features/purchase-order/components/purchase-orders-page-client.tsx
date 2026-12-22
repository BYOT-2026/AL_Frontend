"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { listPurchaseListItems } from "@/features/purchase-list/api/list-purchase-list-items";
import { listPurchaseQueue } from "@/features/purchase-list/api/list-purchase-queue";
import { buildPurchaseListBatchLookup } from "@/features/purchase-list/model/purchase-queue-batch-lookup";
import { listPurchaseOrders } from "@/features/purchase-order/api/list-purchase-orders";
import { cancelPurchaseQueueItems } from "@/features/purchase-list/api/cancel-purchase-queue";
import { PurchaseOrdersListHeaderActions } from "@/features/purchase-order/components/purchase-orders-list-header-actions";
import { PurchaseOrdersScreen } from "@/features/purchase-order/components/purchase-orders-screen";
import { purchaseOrderListItemMatchesSearch } from "@/features/purchase-order/model/purchase-orders-list-search";
import {
  parsePurchaseOrdersListUrl,
  purchaseOrdersListUrlPatch,
} from "@/features/purchase-order/model/purchase-orders-list-url";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { buyingPurchaseOrderNewRoute } from "@/features/purchase-order/model/purchase-order-create-url";
import { batchNosForQueueRow } from "@/features/purchase-list/model/purchase-queue-batch-lookup";
import {
  purchaseQueueItemCodeLabel,
  purchaseQueueItemNameLabel,
} from "@/features/purchase-list/model/purchase-list-display";

export function PurchaseOrdersPageClient() {
  const ready = useRequirePermission("purchase_order.manage");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [queueSelectedKeys, setQueueSelectedKeys] = React.useState<string[]>(
    []
  );
  const [queueCancelOpen, setQueueCancelOpen] = React.useState(false);
  const [queueCancelBusy, setQueueCancelBusy] = React.useState(false);
  const [queueCancelTargetKey, setQueueCancelTargetKey] = React.useState<
    string | null
  >(null);

  const urlState = React.useMemo(
    () => parsePurchaseOrdersListUrl(searchParams),
    [searchParams]
  );

  const replaceUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + purchaseOrdersListUrlPatch(next), {
        scroll: false,
      });
    },
    [pathname, router, urlState]
  );

  const onSearchCommit = React.useCallback(
    (q: string) => replaceUrl({ q }),
    [replaceUrl]
  );

  const { searchInput, setSearchInput } = useDebouncedListSearchQuery({
    urlQ: urlState.q,
    onCommit: onSearchCommit,
  });

  const listQuery = useQuery({
    queryKey: createQueryKey("purchase-orders", "list"),
    enabled: ready,
    queryFn: () => listPurchaseOrders({ limit: ERP_LIST_PAGE_SIZE, offset: 0 }),
  });

  const queueQuery = useQuery({
    queryKey: createQueryKey("purchase-list", "queue"),
    enabled: ready,
    queryFn: () => listPurchaseQueue(),
  });

  const submittedListQuery = useQuery({
    queryKey: createQueryKey("purchase-list", "submitted"),
    enabled: ready,
    queryFn: () => listPurchaseListItems({ state: "Submitted" }),
  });

  const purchaseListBatchLookup = React.useMemo(
    () => buildPurchaseListBatchLookup(submittedListQuery.data ?? []),
    [submittedListQuery.data]
  );

  const filterQ = urlState.q.trim().toLowerCase();

  const queueItems = React.useMemo(() => {
    const items = queueQuery.data ?? [];
    if (!filterQ) return items;
    return items.filter((row) => {
      const haystack = [
        row.itemName,
        row.itemCode,
        row.itemId,
        row.plant,
        row.uom,
        row.queueKey,
        ...row.salesOrders.map((so) => so.salesOrderNumber),
        ...batchNosForQueueRow(row.purchaseListItemIds, purchaseListBatchLookup),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(filterQ);
    });
  }, [filterQ, purchaseListBatchLookup, queueQuery.data]);

  const orders = React.useMemo(() => {
    const items = listQuery.data?.items ?? [];
    return filterQ
      ? items.filter((row) => purchaseOrderListItemMatchesSearch(row, filterQ))
      : items;
  }, [filterQ, listQuery.data?.items]);

  const isLoading =
    listQuery.isLoading ||
    queueQuery.isLoading ||
    submittedListQuery.isLoading;
  const isError =
    listQuery.isError || queueQuery.isError || submittedListQuery.isError;
  const error =
    listQuery.error ?? queueQuery.error ?? submittedListQuery.error ?? null;

  const invalidateProcurement = React.useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: createQueryKey("purchase-orders"),
      }),
      queryClient.invalidateQueries({
        queryKey: createQueryKey("purchase-list"),
      }),
    ]);
  }, [queryClient]);

  const queueCancelTarget = React.useMemo(() => {
    if (!queueCancelTargetKey) return null;
    return (
      queueItems.find((row) => row.queueKey === queueCancelTargetKey) ??
      queueQuery.data?.find((row) => row.queueKey === queueCancelTargetKey) ??
      null
    );
  }, [queueCancelTargetKey, queueItems, queueQuery.data]);

  const openQueueCancelDialog = React.useCallback((queueKey: string) => {
    setQueueCancelTargetKey(queueKey);
    setQueueCancelOpen(true);
  }, []);

  const handleQueueCancelOpenChange = React.useCallback((open: boolean) => {
    setQueueCancelOpen(open);
    if (!open) {
      setQueueCancelTargetKey(null);
    }
  }, []);

  const handleConfirmQueueCancel = React.useCallback(async () => {
    if (!queueCancelTargetKey) return;
    setQueueCancelBusy(true);
    try {
      await cancelPurchaseQueueItems([queueCancelTargetKey]);
      await invalidateProcurement();
      setQueueSelectedKeys((current) =>
        current.filter((key) => key !== queueCancelTargetKey)
      );
      setQueueCancelOpen(false);
      setQueueCancelTargetKey(null);
      toast.success("Removed item from the purchase queue.");
    } catch (error) {
      toast.error(userFacingApiMessage(error));
    } finally {
      setQueueCancelBusy(false);
    }
  }, [invalidateProcurement, queueCancelTargetKey]);

  const headerActions = React.useMemo(
    () => (
      <PurchaseOrdersListHeaderActions
        queueSelectedCount={queueSelectedKeys.length}
        busy={queueCancelBusy}
        onCreatePo={() => router.push(buyingPurchaseOrderNewRoute(queueSelectedKeys))}
      />
    ),
    [
      queueCancelBusy,
      queueSelectedKeys,
      router,
    ]
  );

  if (!ready) {
    return null;
  }

  return (
    <>
      <DashboardChrome title="Purchase Order" actions={headerActions} />
      <ConfirmationDialog
        open={queueCancelOpen}
        onOpenChange={handleQueueCancelOpenChange}
        title="Remove from purchase queue?"
        description={
          queueCancelTarget ? (
            <>
              This cancels the pending quantity for{" "}
              <span className="font-medium">
                {purchaseQueueItemNameLabel(queueCancelTarget)}
              </span>
              {purchaseQueueItemCodeLabel(queueCancelTarget) !== "—" ? (
                <>
                  {" "}
                  <span className="font-mono text-xs">
                    ({purchaseQueueItemCodeLabel(queueCancelTarget)})
                  </span>
                </>
              ) : null}{" "}
              on the purchase list. Draft or submitted purchase orders are not
              cancelled.
            </>
          ) : (
            "This cancels the pending quantity for this queue row on the purchase list. Draft or submitted purchase orders are not cancelled."
          )
        }
        confirmLabel="Remove from queue"
        confirmVariant="destructive"
        busy={queueCancelBusy}
        onConfirm={() => void handleConfirmQueueCancel()}
      />
      <PurchaseOrdersScreen
        tab={urlState.tab}
        onTabChange={(tab) => {
          setQueueSelectedKeys([]);
          replaceUrl({ tab });
        }}
        queueItems={queueItems}
        purchaseListBatchLookup={purchaseListBatchLookup}
        orders={orders}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        queueSelectedKeys={queueSelectedKeys}
        onQueueToggleSelected={(queueKey, selected) => {
          setQueueSelectedKeys((current) =>
            selected
              ? [...current.filter((key) => key !== queueKey), queueKey]
              : current.filter((key) => key !== queueKey)
          );
        }}
        onQueueSelectAll={(selected) => {
          setQueueSelectedKeys(
            selected ? queueItems.map((row) => row.queueKey) : []
          );
        }}
        onQueueRemoveItem={openQueueCancelDialog}
        queueRemovingKey={queueCancelBusy ? queueCancelTargetKey : null}
        isLoading={isLoading}
        isError={isError}
        errorMessage={userFacingApiMessage(error)}
        onRetry={() => {
          void listQuery.refetch();
          void queueQuery.refetch();
          void submittedListQuery.refetch();
        }}
      />
    </>
  );
}