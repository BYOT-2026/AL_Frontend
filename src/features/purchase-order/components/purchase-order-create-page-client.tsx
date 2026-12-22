"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorState } from "@/components/ui/error-state";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { useStockWriteItemsCatalog } from "@/features/item/hooks/use-stock-write-items-catalog";
import { listPurchaseQueue } from "@/features/purchase-list/api/list-purchase-queue";
import { purchaseOrderItemComboboxGroups } from "@/features/purchase-order/lib/purchase-order-item-combobox";
import { queueItemsAvailableForPoDraft } from "@/features/purchase-order/model/purchase-order-edit-draft";
import {
  createPurchaseOrder,
  submitPurchaseOrder,
} from "@/features/purchase-order/api/mutate-purchase-order";
import { PurchaseOrderCreateScreen } from "@/features/purchase-order/components/purchase-order-create-screen";
import {
  createManualPurchaseOrderDraftLine,
  purchaseOrderCreateDraftFromQueueKeys,
  type PurchaseOrderCreateDraftLine,
} from "@/features/purchase-order/model/purchase-order-create-draft";
import { parsePurchaseOrderCreateQueueKeys } from "@/features/purchase-order/model/purchase-order-create-url";
import { createSupplier } from "@/features/supplier/api/create-supplier";
import { listSuppliers } from "@/features/supplier/api/list-suppliers";
import { SupplierDialog } from "@/features/supplier/components/supplier-dialog";
import { toSupplierCreateRequest } from "@/features/supplier/model/supplier-form-mappers";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  BUYING_PURCHASE_ORDERS_NEW_ROUTE,
  BUYING_PURCHASE_ORDERS_ROUTE,
  buyingPurchaseOrderDetailRoute,
} from "@/lib/routes/master-routes";

export function PurchaseOrderCreatePageClient() {
  const ready = useRequirePermission("purchase_order.manage");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const queueKeysFromUrl = React.useMemo(
    () => parsePurchaseOrderCreateQueueKeys(searchParams),
    [searchParams]
  );
  const queueSeedKey = queueKeysFromUrl.join("\0");

  const [supplierId, setSupplierId] = React.useState("");
  const [supplierCreateOpen, setSupplierCreateOpen] = React.useState(false);
  const [draftLines, setDraftLines] = React.useState<
    PurchaseOrderCreateDraftLine[]
  >([]);
  const [draftSeeded, setDraftSeeded] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const idempotencyKeyRef = React.useRef(crypto.randomUUID());
  const wasOnCreateRouteRef = React.useRef(false);
  const lastQueueSeedRef = React.useRef<string | null>(null);

  const resetNewPurchaseOrderForm = React.useCallback(() => {
    setSupplierId("");
    setDraftLines([]);
    setDraftSeeded(false);
    setPending(false);
    idempotencyKeyRef.current = crypto.randomUUID();
  }, []);

  React.useEffect(() => {
    const onCreateRoute = pathname === BUYING_PURCHASE_ORDERS_NEW_ROUTE;
    const enteredCreate = onCreateRoute && !wasOnCreateRouteRef.current;
    const queueSeedChanged =
      onCreateRoute && lastQueueSeedRef.current !== queueSeedKey;

    if (enteredCreate || queueSeedChanged) {
      resetNewPurchaseOrderForm();
      lastQueueSeedRef.current = queueSeedKey;
    }

    wasOnCreateRouteRef.current = onCreateRoute;
  }, [pathname, queueSeedKey, resetNewPurchaseOrderForm]);

  const suppliersQuery = useQuery({
    queryKey: createQueryKey("suppliers", "po-create"),
    enabled: ready,
    queryFn: () => listSuppliers({ limit: 100, offset: 0 }),
  });

  const itemCatalog = useStockWriteItemsCatalog(ready);
  const itemComboboxGroups = React.useMemo(
    () => purchaseOrderItemComboboxGroups(itemCatalog.items),
    [itemCatalog.items]
  );

  const queueQuery = useQuery({
    queryKey: createQueryKey("purchase-list", "queue"),
    enabled: ready,
    queryFn: () => listPurchaseQueue(),
  });

  React.useEffect(() => {
    if (pathname !== BUYING_PURCHASE_ORDERS_NEW_ROUTE) return;
    if (!queueQuery.isSuccess || draftSeeded) return;
    if (queueKeysFromUrl.length === 0) {
      setDraftLines([createManualPurchaseOrderDraftLine()]);
      setDraftSeeded(true);
      return;
    }
    setDraftLines(
      purchaseOrderCreateDraftFromQueueKeys(
        queueQuery.data ?? [],
        queueKeysFromUrl
      )
    );
    setDraftSeeded(true);
  }, [
    draftSeeded,
    pathname,
    queueKeysFromUrl,
    queueQuery.data,
    queueQuery.isSuccess,
  ]);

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
    return queueItemsAvailableForPoDraft(queueQuery.data ?? [], draftLines);
  }, [draftLines, queueQuery.data]);

  const persistPo = React.useCallback(
    async (submitAfterCreate: boolean) => {
      if (!supplierId) {
        toast.error("Please select a supplier.");
        return;
      }
      if (draftLines.length === 0) {
        toast.error("Add at least one line to the purchase order.");
        return;
      }
      const missingItem = draftLines.some((line) => !line.itemId?.trim());
      if (missingItem) {
        toast.error("Each line needs an item selected.");
        return;
      }
      const invalidQty = draftLines.some(
        (line) => line.poQty.trim() === "" || Number(line.poQty) <= 0
      );
      if (invalidQty) {
        toast.error("Each line needs a PO quantity greater than zero.");
        return;
      }

      setPending(true);
      try {
        const headerPlant =
          draftLines.find((line) => line.plant.trim() !== "")?.plant.trim() ??
          "";
        const created = await createPurchaseOrder({
          supplierId,
          plant: headerPlant,
          notes: null,
          idempotencyKey: idempotencyKeyRef.current,
          lines: draftLines.map((line) => ({
            itemId: line.itemId,
            poQty: line.poQty,
            requiredQty: String(line.requiredQty),
            plant: line.plant,
            queueKey: line.queueKey,
            purchaseListItemIds: line.purchaseListItemIds,
          })),
        });

        if (submitAfterCreate) {
          await submitPurchaseOrder(created.id);
          toast.success(`Submitted purchase order ${created.poNo}`);
        } else {
          toast.success(`Saved draft purchase order ${created.poNo}`);
        }
        await queryClient.invalidateQueries({
          queryKey: createQueryKey("purchase-orders"),
        });
        await queryClient.invalidateQueries({
          queryKey: createQueryKey("purchase-list"),
        });
        router.push(buyingPurchaseOrderDetailRoute(created.id));
      } catch (error) {
        toast.error(
          submitAfterCreate
            ? "Could not submit purchase order"
            : "Could not save purchase order",
          { description: userFacingApiMessage(error) }
        );
      } finally {
        setPending(false);
      }
    },
    [draftLines, queryClient, router, supplierId]
  );

  const headerTitle = React.useMemo(
    () => (
      <DocumentHeaderStatusBadges>
        <StatusBadge status="Draft" compact />
        <StatusBadge status="Not saved" tone="warning" compact />
      </DocumentHeaderStatusBadges>
    ),
    []
  );

  if (!ready) {
    return null;
  }

  const loadError = suppliersQuery.error ?? queueQuery.error;

  return (
    <>
      <DashboardChrome
        title={headerTitle}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => router.push(BUYING_PURCHASE_ORDERS_ROUTE)}
            >
              Back
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => void persistPo(false)}
            >
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Saving…
                </>
              ) : (
                "Save as draft"
              )}
            </Button>
            <Button
              type="button"
              variant="saveSubmit"
              size="sm"
              disabled={pending}
              onClick={() => void persistPo(true)}
            >
              Submit PO
            </Button>
          </div>
        }
      />
      <PageContainer>
        <ContentArea className="gap-6">
          {loadError ? (
            <ErrorState
              title="Could not load purchase order form"
              description={userFacingApiMessage(loadError)}
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void suppliersQuery.refetch();
                  void queueQuery.refetch();
                }}
              >
                Retry
              </Button>
            </ErrorState>
          ) : suppliersQuery.isLoading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : (
            <PurchaseOrderCreateScreen
              supplierId={supplierId}
              onSupplierIdChange={setSupplierId}
              supplierOptions={supplierOptions}
              suppliersLoading={suppliersQuery.isLoading}
              onNewSupplier={() => setSupplierCreateOpen(true)}
              draftLines={draftLines}
              onDraftLinesChange={setDraftLines}
              availableQueueItems={availableQueueItems}
              itemComboboxGroups={itemComboboxGroups}
            />
          )}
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
            setSupplierId(created.id);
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