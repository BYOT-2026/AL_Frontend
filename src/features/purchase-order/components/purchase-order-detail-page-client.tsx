"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { useStockWriteItemsCatalog } from "@/features/item/hooks/use-stock-write-items-catalog";
import { listPurchaseQueue } from "@/features/purchase-list/api/list-purchase-queue";
import { purchaseOrderItemComboboxGroups } from "@/features/purchase-order/lib/purchase-order-item-combobox";
import { createSupplier } from "@/features/supplier/api/create-supplier";
import { listSuppliers } from "@/features/supplier/api/list-suppliers";
import { SupplierDialog } from "@/features/supplier/components/supplier-dialog";
import { toSupplierCreateRequest } from "@/features/supplier/model/supplier-form-mappers";
import { getPurchaseOrderById } from "@/features/purchase-order/api/get-purchase-order";
import {
  addPurchaseOrderRemark,
  cancelPurchaseOrder,
  patchPurchaseOrder,
  submitPurchaseOrder,
} from "@/features/purchase-order/api/mutate-purchase-order";
import { PurchaseOrderCreateScreen } from "@/features/purchase-order/components/purchase-order-create-screen";
import { PurchaseOrderActionsDropdown } from "@/features/purchase-order/components/purchase-order-actions-dropdown";
import { PurchaseOrderDraftHeaderActions } from "@/features/purchase-order/components/purchase-order-draft-header-actions";
import { downloadPurchaseOrderLinesExcel } from "@/features/purchase-order/export/purchase-order-lines-excel";
import {
  purchaseOrderExcelExportFilename,
  purchaseOrderExcelRowsFromDetailLines,
} from "@/features/purchase-order/model/purchase-order-excel-export";
import { PurchaseOrderDetailScreen } from "@/features/purchase-order/components/purchase-order-detail-screen";
import { PurchaseOrderRemarksPanel } from "@/features/purchase-order/components/purchase-order-remarks-panel";
import { isPurchaseOrderDraftStatus } from "@/features/purchase-order/model/purchase-order-draft-status";
import {
  purchaseOrderEditDraftFromDetail,
  purchaseOrderEditDraftHeaderPlant,
  purchaseOrderEditDraftIsDirty,
  purchaseOrderEditDraftSeed,
  queueItemsAvailableForPoDraft,
  type PurchaseOrderEditDraft,
} from "@/features/purchase-order/model/purchase-order-edit-draft";
import { formatPurchaseOrderIdForDisplay } from "@/features/purchase-order/model/format-purchase-order-display";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { BUYING_PURCHASE_ORDERS_ROUTE } from "@/lib/routes/master-routes";
import { cn } from "@/lib/utils";

export type PurchaseOrderDetailPageClientProps = {
  purchaseOrderId: string;
};

export function PurchaseOrderDetailPageClient({
  purchaseOrderId,
}: PurchaseOrderDetailPageClientProps) {
  const ready = useRequirePermission("purchase_order.manage");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [followUpRemark, setFollowUpRemark] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [supplierCreateOpen, setSupplierCreateOpen] = React.useState(false);
  const [editDraft, setEditDraft] =
    React.useState<PurchaseOrderEditDraft | null>(null);
  const [baselineDraft, setBaselineDraft] =
    React.useState<PurchaseOrderEditDraft | null>(null);
  const [draftSeed, setDraftSeed] = React.useState<string | null>(null);

  const detailQuery = useQuery({
    queryKey: createQueryKey("purchase-orders", "detail", purchaseOrderId),
    enabled: ready,
    queryFn: () => getPurchaseOrderById(purchaseOrderId),
  });

  const detail = detailQuery.data;
  const isDraft = detail ? isPurchaseOrderDraftStatus(detail.status) : false;

  const itemCatalog = useStockWriteItemsCatalog(ready && isDraft);
  const itemComboboxGroups = React.useMemo(
    () => purchaseOrderItemComboboxGroups(itemCatalog.items),
    [itemCatalog.items]
  );

  const queueQuery = useQuery({
    queryKey: createQueryKey("purchase-list", "queue"),
    enabled: ready && isDraft,
    queryFn: () => listPurchaseQueue(),
  });

  const suppliersQuery = useQuery({
    queryKey: createQueryKey("suppliers", "po-detail"),
    enabled: ready && isDraft,
    queryFn: () => listSuppliers({ limit: 100, offset: 0 }),
  });

  const queueItems = queueQuery.data ?? [];

  React.useEffect(() => {
    if (!detail || !isDraft) return;
    const seed = purchaseOrderEditDraftSeed(detail);
    if (seed === draftSeed && editDraft) return;
    const next = purchaseOrderEditDraftFromDetail(detail, queueItems);
    setEditDraft(next);
    setBaselineDraft(next);
    setDraftSeed(seed);
  }, [detail, draftSeed, editDraft, isDraft, queueItems]);

  const supplierOptions = React.useMemo(
    () =>
      suppliersQuery.data?.items.map((supplier) => ({
        value: supplier.id,
        label: supplier.name,
      })) ?? [],
    [suppliersQuery.data?.items]
  );

  const existingSupplierNames = React.useMemo(
    () => supplierOptions.map((row) => row.label),
    [supplierOptions]
  );

  const availableQueueItems = React.useMemo(() => {
    if (!editDraft) return [];
    return queueItemsAvailableForPoDraft(queueItems, editDraft.lines);
  }, [editDraft, queueItems]);

  const isDirty =
    baselineDraft && editDraft
      ? purchaseOrderEditDraftIsDirty(baselineDraft, editDraft)
      : false;

  const refresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("purchase-orders"),
    });
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("purchase-list"),
    });
  };

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      await refresh();
      toast.success(success);
      return true;
    } catch (error) {
      toast.error(userFacingApiMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveDraft = async () => {
    if (!detail || !editDraft) return;
    if (!editDraft.supplierId) {
      toast.error("Please select a supplier.");
      return;
    }
    if (editDraft.lines.length === 0) {
      toast.error("Add at least one line to the purchase order.");
      return;
    }
    const missingItem = editDraft.lines.some((line) => !line.itemId?.trim());
    if (missingItem) {
      toast.error("Each line needs an item selected.");
      return;
    }
    const invalidQty = editDraft.lines.some(
      (line) => line.poQty.trim() === "" || Number(line.poQty) <= 0
    );
    if (invalidQty) {
      toast.error("Each line needs a PO quantity greater than zero.");
      return;
    }

    const saved = await run(
      () =>
        patchPurchaseOrder(detail.id, {
          supplierId: editDraft.supplierId,
          plant: purchaseOrderEditDraftHeaderPlant(editDraft.lines),
          lines: editDraft.lines.map((line) => ({
            ...(line.lineId ? { id: line.lineId } : {}),
            itemId: line.itemId,
            poQty: line.poQty,
            requiredQty: String(line.requiredQty),
            plant: line.plant,
            queueKey: line.queueKey,
            purchaseListItemIds: line.purchaseListItemIds,
          })),
        }),
      "Purchase order saved"
    );
    if (saved) {
      setDraftSeed(null);
    }
  };

  const handleDownloadExcel = React.useCallback(async () => {
    if (!detail || isDraft) return;
    const rows = purchaseOrderExcelRowsFromDetailLines(detail.lines);
    if (rows.length === 0) {
      toast.error("No lines to export.");
      return;
    }
    try {
      await downloadPurchaseOrderLinesExcel(
        rows,
        purchaseOrderExcelExportFilename(detail.poNo)
      );
    } catch (error) {
      toast.error("Could not download Excel", {
        description: userFacingApiMessage(error),
      });
    }
  }, [detail, isDraft]);

  const headerTitle = React.useMemo(() => {
    if (!detail) return "Purchase order" as const;
    return (
      <DocumentHeaderStatusBadges>
        <StatusBadge status={detail.status} compact />
        {isDraft ? (
          isDirty ? (
            <StatusBadge status="Not saved" tone="warning" compact />
          ) : (
            <StatusBadge status="Saved" tone="success" compact />
          )
        ) : (
          <StatusBadge status="Saved" tone="success" compact />
        )}
      </DocumentHeaderStatusBadges>
    );
  }, [detail, isDraft, isDirty]);

  if (!ready) {
    return null;
  }

  return (
    <>
      <DashboardChrome
        title={headerTitle}
        breadcrumbLastLabel={
          detail ? formatPurchaseOrderIdForDisplay(detail.poNo) : undefined
        }
        actions={
          detail && isDraft ? (
            <PurchaseOrderDraftHeaderActions
              busy={busy}
              saveDisabled={!isDirty}
              submitDisabled={isDirty}
              onBack={() => router.push(BUYING_PURCHASE_ORDERS_ROUTE)}
              onSave={() => void saveDraft()}
              onSubmit={() =>
                void run(
                  () => submitPurchaseOrder(detail.id),
                  "Purchase order submitted"
                )
              }
              onCancelPo={() =>
                void run(
                  () => cancelPurchaseOrder(detail.id),
                  "Purchase order cancelled"
                )
              }
            />
          ) : detail ? (
            <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-2 md:w-auto md:shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push(BUYING_PURCHASE_ORDERS_ROUTE)}
              >
                Back
              </Button>
              <PurchaseOrderActionsDropdown
                onDownloadExcel={() => void handleDownloadExcel()}
              />
            </div>
          ) : null
        }
      />
      <PageContainer>
        <ContentArea className="gap-6">
          {detailQuery.isLoading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : detailQuery.isError ? (
            <ErrorState
              title="Could not load purchase order"
              description={userFacingApiMessage(detailQuery.error)}
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => void detailQuery.refetch()}
              >
                Retry
              </Button>
            </ErrorState>
          ) : detail && isDraft && editDraft ? (
            <div className="w-full space-y-5">
              <PurchaseOrderCreateScreen
                supplierId={editDraft.supplierId}
                onSupplierIdChange={(supplierId) =>
                  setEditDraft((prev) =>
                    prev ? { ...prev, supplierId } : prev
                  )
                }
                supplierOptions={supplierOptions}
                suppliersLoading={suppliersQuery.isLoading}
                onNewSupplier={() => setSupplierCreateOpen(true)}
                draftLines={editDraft.lines}
                onDraftLinesChange={(lines) =>
                  setEditDraft((prev) => (prev ? { ...prev, lines } : prev))
                }
                availableQueueItems={availableQueueItems}
                itemComboboxGroups={itemComboboxGroups}
              />
              <PurchaseOrderRemarksPanel
                remarks={detail.remarks}
                followUpRemark={followUpRemark}
                onFollowUpRemarkChange={setFollowUpRemark}
                addRemarkPending={busy}
                onAddRemark={() => {
                  const text = followUpRemark.trim();
                  if (!text) return;
                  void run(
                    () => addPurchaseOrderRemark(detail.id, text),
                    "Remark saved"
                  ).then((ok) => {
                    if (ok) setFollowUpRemark("");
                  });
                }}
              />
            </div>
          ) : detail ? (
            <>
              <PurchaseOrderDetailScreen detail={detail} />
              <PurchaseOrderRemarksPanel
                remarks={detail.remarks}
                followUpRemark={followUpRemark}
                onFollowUpRemarkChange={setFollowUpRemark}
                addRemarkPending={busy}
                onAddRemark={() => {
                  const text = followUpRemark.trim();
                  if (!text) return;
                  void run(
                    () => addPurchaseOrderRemark(detail.id, text),
                    "Remark saved"
                  ).then((ok) => {
                    if (ok) setFollowUpRemark("");
                  });
                }}
              />
            </>
          ) : null}
        </ContentArea>
      </PageContainer>
      <SupplierDialog
        open={supplierCreateOpen}
        onOpenChange={setSupplierCreateOpen}
        mode="create"
        existingSupplierNames={existingSupplierNames}
        onSubmitForm={async (values) => {
          try {
            const created = await createSupplier(
              toSupplierCreateRequest(values)
            );
            await queryClient.invalidateQueries({
              queryKey: createQueryKey("suppliers"),
            });
            await suppliersQuery.refetch();
            setEditDraft((prev) =>
              prev ? { ...prev, supplierId: created.id } : prev
            );
            toast.success("Supplier created");
          } catch (error) {
            toast.error("Could not create supplier", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
    </>
  );
}
