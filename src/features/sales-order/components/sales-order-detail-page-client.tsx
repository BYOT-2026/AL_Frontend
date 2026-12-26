"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { DocumentQuickLinksEdgePill } from "@/components/shared/document-quick-links-edge-pill";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentActivityTimelineTab } from "@/features/activity";
import { requestApproval } from "@/features/approval/api/mutate-approval";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { updateCustomerById } from "@/features/customer/api/update-customer";
import { CustomerDialog } from "@/features/customer/components/customer-dialog";
import {
  CUSTOMER_FORM_DEFAULTS,
  type CustomerFormValues,
} from "@/features/customer/model/customer-form.schema";
import {
  customerToFormValues,
  toCustomerUpdateRequest,
} from "@/features/customer/model/customer-form-mappers";
import type { Customer } from "@/features/customer/model/customer.types";
import { useCustomersList } from "@/features/customer/hooks/use-customers-list";
import { getQuotationById } from "@/features/quotation/api/get-quotation";
import { useReferenceQuickLinks } from "@/features/sales-cycle/hooks/use-reference-quick-links";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { listAllItems } from "@/features/item/api/list-all-items";
import { buildQuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  SALES_ORDER_HEADER_DEFAULTS,
  type SalesOrderHeaderValues,
} from "@/features/sales-order/model/sales-order-header";
import {
  buildSalesOrderPatch,
  salesOrderHeaderFromDetail,
  salesOrderHeaderPatch,
} from "@/features/sales-order/model/sales-order-patch";
import { useUsersList } from "@/features/users/hooks/use-users-list";
import { salesOrderItemComboboxGroups } from "@/features/sales-order/model/sales-order-item-combobox";
import { type SalesOrderCartDraftRow } from "@/features/sales-order/components/sales-order-cart-draft-editor";
import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import {
  cancelSalesOrder,
  confirmSalesOrder,
  patchSalesOrder,
} from "@/features/sales-order/api/mutate-sales-order";
import { SalesOrderCancelDialog } from "@/features/sales-order/components/sales-order-cancel-dialog";
import { SalesOrderDetailHeaderActions } from "@/features/sales-order/components/sales-order-detail-header-actions";
import { SalesOrderDetailsTab } from "@/features/sales-order/components/sales-order-details-tab";
import { SalesOrderEditAccessDialog } from "@/features/sales-order/components/sales-order-edit-access-dialog";
import { useFacilityBreakdownDirectory } from "@/features/facility";
import { SalesOrderLinesTable } from "@/features/sales-order/components/sales-order-lines-table";
import { SalesOrderLedgersTab } from "@/features/sales-order/components/sales-order-ledgers-tab";
import type { SalesOrderRecordAction } from "@/features/sales-order/model/sales-order-record-actions";
import { withKnownFacilities } from "@/lib/inventory/facility-breakdown";
import type { FulfillmentMode } from "./sales-order-fulfillment-dialog";
import { useSalesCart } from "@/features/sales-order/hooks/use-sales-fulfillment";
import { SalesOrderFulfillmentPanel } from "@/features/sales-order/components/sales-order-fulfillment-panel";
import { SalesOrderStatusBadge } from "@/features/sales-order/components/sales-order-status-badge";
import { useSalesOrder } from "@/features/sales-order/hooks/use-sales-order";
import {
  parseSalesOrderDetailActivityId,
  parseSalesOrderDetailTab,
  SALES_ORDER_DETAIL_ACTIVITY_ID_PARAM,
  salesOrderDetailTabQuery,
  type SalesOrderDetailTab,
} from "@/features/sales-order/model/sales-order-detail-tab";
import {
  canEditSalesOrderLines,
  canRequestSalesOrderEditAccess,
  salesOrderEditAccessBadge,
} from "@/features/sales-order/model/sales-order-edit-access";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";
import {
  salesCartSummaryNeedsPreview,
  salesCartSummaryPreview,
} from "@/features/sales-order/model/sales-cart-summary-preview";
import {
  salesOrderLineDraftSeed,
  salesOrderLineDraftsFromDetail,
  salesOrderLinesAreDirty,
  type SalesOrderLineDraft,
} from "@/features/sales-order/model/sales-order-line-draft";
import {
  salesOrderListBackupExecutivesLabel,
  salesOrderListPartyName,
  salesOrderListSalesExecutiveName,
} from "@/features/sales-order/model/sales-order-list-display";
import { hasPermissionKey } from "@/lib/permissions";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";
import { SELLING_SALES_ORDERS_ROUTE } from "@/lib/routes/master-routes";

export type SalesOrderDetailPageClientProps = {
  salesOrderId: string;
};

export function SalesOrderDetailPageClient({
  salesOrderId,
}: SalesOrderDetailPageClientProps) {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const { isBootstrapping, user } = useAuth();
  const permissions = user?.permissions ?? [];
  const bypassEditApproval = hasPermissionKey(
    permissions,
    "exclude.edit_sales_order"
  );
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const activeTab = parseSalesOrderDetailTab(searchParams.get("tab"));
  const [recordAction, setRecordAction] =
    React.useState<SalesOrderRecordAction | null>(null);
  const facilityDirectory = useFacilityBreakdownDirectory(
    queriesEnabled &&
      (activeTab === "sales-cart" ||
        activeTab === "ledgers" ||
        recordAction === "return")
  );
  const activityFocusId = parseSalesOrderDetailActivityId(
    searchParams.get(SALES_ORDER_DETAIL_ACTIVITY_ID_PARAM)
  );
  const detailQuery = useSalesOrder(salesOrderId, queriesEnabled);
  const [fulfillmentMode, setFulfillmentMode] =
    React.useState<FulfillmentMode | null>(null);
  const [selectedCartLines, setSelectedCartLines] = React.useState<string[]>(
    []
  );
  const [selectedSlips, setSelectedSlips] = React.useState<string[]>([]);
  const headerCart = useSalesCart(
    salesOrderId,
    queriesEnabled &&
      (detailQuery.data?.status === "confirmed" || recordAction === "return")
  );
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [editAccessOpen, setEditAccessOpen] = React.useState(false);
  const [editReason, setEditReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [lineDrafts, setLineDrafts] = React.useState<
    Record<string, SalesOrderLineDraft>
  >({});
  const [headerDraft, setHeaderDraft] = React.useState<SalesOrderHeaderValues>(
    SALES_ORDER_HEADER_DEFAULTS
  );
  const [newLines, setNewLines] = React.useState<SalesOrderCartDraftRow[]>([]);
  const [removedIds, setRemovedIds] = React.useState<string[]>([]);
  const [lineDraftSeed, setLineDraftSeed] = React.useState<string | null>(null);
  const [editCustomer, setEditCustomer] = React.useState<Customer | null>(null);

  const itemsQuery = useQuery({
    queryKey: createQueryKey("items", "all-for-catalog-hints"),
    enabled: queriesEnabled && Boolean(detailQuery.data),
    queryFn: () => listAllItems(),
    staleTime: 120_000,
  });
  const customersQuery = useCustomersList({
    enabled: queriesEnabled,
    limit: 100,
    offset: 0,
  });
  const catalogHints = buildQuotationCatalogHints(itemsQuery.data ?? [], []);
  const detail = detailQuery.data;
  const nextLineDraftSeed = detail ? salesOrderLineDraftSeed(detail) : null;
  if (nextLineDraftSeed !== lineDraftSeed) {
    setLineDraftSeed(nextLineDraftSeed);
    setLineDrafts(detail ? salesOrderLineDraftsFromDetail(detail) : {});
    setHeaderDraft(
      detail ? salesOrderHeaderFromDetail(detail) : SALES_ORDER_HEADER_DEFAULTS
    );
    setNewLines([]);
    setRemovedIds([]);
  }
  const showRequestEditAccess = detail
    ? canRequestSalesOrderEditAccess(detail, bypassEditApproval)
    : false;
  const canEditLines = detail
    ? canEditSalesOrderLines(detail, bypassEditApproval)
    : false;
  const editAccessBadge =
    detail && !bypassEditApproval ? salesOrderEditAccessBadge(detail) : null;
  const usersQuery = useUsersList({
    enabled: queriesEnabled && canEditLines,
    limit: 100,
    offset: 0,
    status: "active",
  });
  const partyOptions: EnquiryPartyOption[] = (
    customersQuery.data?.items ?? []
  ).map((row) => ({
    value: `customer:${row.id}`,
    label: row.name,
    mobile: row.phone,
    typeLabel: "Customer",
  }));
  if (
    detail?.customerId &&
    !partyOptions.some((row) => row.value === `customer:${detail.customerId}`)
  ) {
    partyOptions.push({
      value: `customer:${detail.customerId}`,
      label: detail.customerName ?? detail.refName ?? detail.customerId,
      mobile: detail.mobileNumber ?? "",
      typeLabel: "Customer",
    });
  }
  const executiveOptions = (usersQuery.data?.users ?? []).map((user) => ({
    value: user.id,
    label:
      [user.firstName, user.lastName].filter(Boolean).join(" ") ||
      user.username,
  }));
  if (
    detail?.salesExecutiveId &&
    !executiveOptions.some((option) => option.value === detail.salesExecutiveId)
  ) {
    executiveOptions.push({
      value: detail.salesExecutiveId,
      label: detail.salesExecutiveName ?? detail.salesExecutiveId,
    });
  }
  detail?.backupExecutiveIds.forEach((id, index) => {
    if (!executiveOptions.some((option) => option.value === id))
      executiveOptions.push({
        value: id,
        label: detail.backupExecutiveNames[index] ?? id,
      });
  });
  const itemsById = new Map(
    (itemsQuery.data ?? []).map((item) => [item.id, item])
  );
  const itemGroups = salesOrderItemComboboxGroups(itemsQuery.data ?? []);
  const linesDirty = detail
    ? salesOrderLinesAreDirty(detail, lineDrafts) ||
      Object.keys(salesOrderHeaderPatch(detail, headerDraft)).length > 0 ||
      removedIds.length > 0 ||
      newLines.some(
        (line) =>
          line.itemId.trim() ||
          line.unitPrice.trim() ||
          (line.orderedQty.trim() && line.orderedQty.trim() !== "1")
      )
    : false;
  const cartSummaryOverride = React.useMemo(() => {
    if (!canEditLines || !detail || !headerCart.data) return undefined;
    if (
      !salesCartSummaryNeedsPreview(detail, lineDrafts, removedIds, newLines)
    ) {
      return undefined;
    }
    return salesCartSummaryPreview({
      base: headerCart.data.summary,
      detail,
      drafts: lineDrafts,
      removedIds,
      newLines,
    });
  }, [canEditLines, detail, headerCart.data, lineDrafts, removedIds, newLines]);
  const salesExecutiveName = detail
    ? salesOrderListSalesExecutiveName(detail)
    : null;
  const backupExecutiveLabel = detail
    ? salesOrderListBackupExecutivesLabel(detail)
    : null;
  const partyName = React.useMemo(() => {
    if (!detail) return null;
    const fromApi = salesOrderListPartyName(detail);
    if (fromApi !== "—") return fromApi;
    if (detail.customerId) {
      return (
        customersQuery.data?.items.find((row) => row.id === detail.customerId)
          ?.name ?? null
      );
    }
    return null;
  }, [customersQuery.data?.items, detail]);

  const quotationQuery = useQuery({
    queryKey: createQueryKey(
      "quotations",
      "detail",
      detail?.quotationId ?? "none"
    ),
    enabled: queriesEnabled && Boolean(detail?.quotationId?.trim()),
    queryFn: () => getQuotationById(detail!.quotationId!),
    staleTime: 120_000,
  });

  const referenceQuickLinksQuery = useReferenceQuickLinks(
    detail?.referenceId,
    {
      currentStage: "sales_order",
      salesOrderId: detail?.id,
      quotationId: detail?.quotationId ?? null,
      quotationNumber: quotationQuery.data?.quotationNumber ?? null,
    },
    queriesEnabled && Boolean(detail?.referenceId)
  );
  const quickLinks = referenceQuickLinksQuery.data ?? [];

  const onEditParty = () => {
    const customerId = (
      detail?.status === "draft" && canEditLines
        ? headerDraft.partyValue.replace(/^customer:/, "")
        : (detail?.customerId ?? "")
    ).trim();
    if (!customerId) {
      toast.error("No customer on this sales order");
      return;
    }
    const customer =
      customersQuery.data?.items.find((row) => row.id === customerId) ?? null;
    if (!customer) {
      toast.error("Could not load customer", {
        description: "Try refreshing the page.",
      });
      return;
    }
    setEditCustomer(customer);
  };

  const setSalesOrderTab = React.useCallback(
    (tab: SalesOrderDetailTab) => {
      router.replace(`${pathname}${salesOrderDetailTabQuery(tab)}`, {
        scroll: false,
      });
    },
    [pathname, router]
  );

  React.useEffect(() => {
    if (!activityFocusId || activeTab === "activity") {
      return;
    }
    router.replace(
      `${pathname}${salesOrderDetailTabQuery("activity", {
        activityId: activityFocusId,
      })}`,
      { scroll: false }
    );
  }, [activeTab, activityFocusId, pathname, router]);

  const clearActivityFocusFromUrl = React.useCallback(() => {
    if (!activityFocusId) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete(SALES_ORDER_DETAIL_ACTIVITY_ID_PARAM);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [activityFocusId, pathname, router, searchParams]);

  if (isBootstrapping) {
    return null;
  }

  const refresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("sales-orders", "detail", salesOrderId),
    });
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("sales-orders", "list"),
    });
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("sales-orders", "cart", salesOrderId),
    });
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("sales-orders", salesOrderId, "returns"),
    });
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: createQueryKey("references", "quick-links"),
      }),
      queryClient.invalidateQueries({ queryKey: createQueryKey("enquiries") }),
      queryClient.invalidateQueries({ queryKey: createQueryKey("quotations") }),
      queryClient.invalidateQueries({ queryKey: createQueryKey("kanban") }),
    ]);
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("purchase-list"),
    });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: createQueryKey("approvals") }),
      queryClient.invalidateQueries({
        queryKey: createQueryKey("sales-ledgers"),
      }),
      queryClient.invalidateQueries({ queryKey: createQueryKey("activities") }),
      queryClient.invalidateQueries({ queryKey: createQueryKey("inventory") }),
      queryClient.invalidateQueries({
        queryKey: createQueryKey("sales-orders", salesOrderId, "slips"),
      }),
    ]);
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

  const saveLines = () => {
    if (!detail || !canEditLines || !linesDirty) return;
    const patch = buildSalesOrderPatch(
      detail,
      headerDraft,
      lineDrafts,
      removedIds,
      newLines
    );
    if (!patch.ok) {
      toast.error(patch.message);
      return;
    }
    if (!patch.body.lines && !patch.body.header) return;
    void run(async () => {
      const saved = await patchSalesOrder(detail.id, patch.body);
      queryClient.setQueryData(
        createQueryKey("sales-orders", "detail", salesOrderId),
        saved
      );
    }, "Sales order saved");
  };

  return (
    <>
      <DashboardChrome
        title={
          detail ? (
            <DocumentHeaderStatusBadges>
              <SalesOrderStatusBadge status={detail.status} compact />
              {editAccessBadge ? (
                <StatusBadge
                  status={editAccessBadge.status}
                  tone={editAccessBadge.tone}
                  compact
                />
              ) : null}
              {canEditLines ? (
                linesDirty ? (
                  <StatusBadge status="Not saved" tone="warning" compact />
                ) : (
                  <StatusBadge status="Saved" tone="success" compact />
                )
              ) : null}
            </DocumentHeaderStatusBadges>
          ) : (
            "Sales order"
          )
        }
        breadcrumbLastLabel={
          detail
            ? formatSalesOrderNumberForDisplay(detail.salesOrderNumber)
            : undefined
        }
        actions={
          detail ? (
            <SalesOrderDetailHeaderActions
              status={detail.status}
              busy={busy}
              showRequestEditAccess={showRequestEditAccess}
              showSave={canEditLines}
              onExpressBill={
                detail.status === "confirmed"
                  ? () => {
                      setFulfillmentMode("express");
                      setSalesOrderTab("sales-cart");
                    }
                  : undefined
              }
              expressDisabled={
                !headerCart.isSuccess ||
                linesDirty ||
                selectedCartLines.length > 0 ||
                selectedSlips.length > 0
              }
              saveDisabled={!linesDirty}
              onConfirm={() => {
                if (linesDirty) {
                  toast.error(
                    "Save the Sales Order changes before confirming."
                  );
                  return;
                }
                setConfirmOpen(true);
              }}
              onBack={() => router.push(SELLING_SALES_ORDERS_ROUTE)}
              onCancel={() => setCancelOpen(true)}
              onRecordPayment={() => {
                setRecordAction("payment");
                setSalesOrderTab("ledgers");
              }}
              onRecordReturn={
                detail.status === "confirmed" || detail.status === "submitted"
                  ? () => {
                      setRecordAction("return");
                      setSalesOrderTab("ledgers");
                    }
                  : undefined
              }
              onRecordExpense={() => {
                setRecordAction("expense");
                setSalesOrderTab("ledgers");
              }}
              onRequestEditAccess={() => setEditAccessOpen(true)}
              onSave={saveLines}
            />
          ) : undefined
        }
      />
      <PageContainer className="pb-10 md:pb-12">
        <ContentArea className="gap-6 pb-2">
          {detailQuery.isLoading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : detailQuery.isError ? (
            <ErrorState
              title="Could not load sales order"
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
          ) : !detail ? (
            <EmptyState title="Sales order not found" />
          ) : (
            <>
              <Tabs
                value={activeTab}
                onValueChange={(value) =>
                  setSalesOrderTab(value as SalesOrderDetailTab)
                }
                className="w-full min-w-0 gap-4"
              >
                <DocumentQuickLinksEdgePill links={quickLinks} />
                <div className="relative w-full min-w-0 pb-3">
                  <div className="flex min-w-0 flex-col gap-4">
                    <div className="-mx-1 min-w-0 [scrollbar-width:none] overflow-x-auto overscroll-x-contain px-1 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                      <TabsList
                        variant="line"
                        className="w-max max-w-none gap-3 pr-2 sm:gap-4"
                      >
                        <TabsTrigger value="details" className="flex-none px-0">
                          Details
                        </TabsTrigger>
                        <TabsTrigger
                          value="sales-cart"
                          className="flex-none px-0"
                        >
                          Sales Cart
                        </TabsTrigger>
                        <TabsTrigger
                          value="activity"
                          className="flex-none px-0"
                        >
                          <span className="sm:hidden">Activity</span>
                          <span className="hidden sm:inline">
                            Activity Timeline
                          </span>
                        </TabsTrigger>
                        <TabsTrigger value="ledgers" className="flex-none px-0">
                          Ledgers
                        </TabsTrigger>
                      </TabsList>
                    </div>
                  </div>
                </div>

                <TabsContent value="details" className="relative min-w-0">
                  <SalesOrderDetailsTab
                    mode={canEditLines ? "editable" : "readonly"}
                    detail={detail}
                    header={headerDraft}
                    onHeaderChange={(patch) =>
                      setHeaderDraft((current) => ({ ...current, ...patch }))
                    }
                    partyOptions={partyOptions}
                    executiveOptions={executiveOptions}
                    partyOptionsLoading={customersQuery.isLoading}
                    executivesLoading={usersQuery.isLoading}
                    customersOnlyParty
                    customerLocked={detail.status !== "draft"}
                    partyName={partyName}
                    salesExecutiveName={salesExecutiveName}
                    backupExecutiveLabel={backupExecutiveLabel}
                    onEditParty={onEditParty}
                  />
                </TabsContent>

                <TabsContent value="sales-cart" className="relative min-w-0">
                  <SalesOrderFulfillmentPanel
                    order={detail}
                    items={itemsQuery.data ?? []}
                    facilityDirectory={facilityDirectory}
                    cartSummaryOverride={cartSummaryOverride}
                    hasUnsavedEdits={linesDirty || busy}
                    mode={fulfillmentMode}
                    setMode={setFulfillmentMode}
                    selectedLines={selectedCartLines}
                    setSelectedLines={setSelectedCartLines}
                    selected={selectedSlips}
                    setSelected={setSelectedSlips}
                    lines={(
                      cart,
                      selection,
                      returns,
                      returnsReady,
                      returnsFailed
                    ) => (
                      <div className="space-y-3">
                        <SalesOrderLinesTable
                          lines={detail.lines}
                          cartLines={cart?.lines}
                          returns={returns}
                          returnsReady={returnsReady}
                          returnsFailed={returnsFailed}
                          selection={selection}
                          busy={busy}
                          newRows={
                            canEditLines
                              ? {
                                  rows: newLines,
                                  itemGroups,
                                  itemsById,
                                  onRowsChange: setNewLines,
                                }
                              : undefined
                          }
                          facilityDirectory={facilityDirectory}
                          catalogHints={catalogHints}
                          readOnly={!canEditLines}
                          drafts={canEditLines ? lineDrafts : undefined}
                          removedIds={removedIds}
                          onToggleRemove={
                            canEditLines
                              ? (id) =>
                                  setRemovedIds((current) =>
                                    current.includes(id)
                                      ? current.filter((entry) => entry !== id)
                                      : [...current, id]
                                  )
                              : undefined
                          }
                          onLineChange={(lineId, patch) => {
                            setLineDrafts((current) => {
                              const previous = current[lineId];
                              if (!previous) return current;
                              return {
                                ...current,
                                [lineId]: { ...previous, ...patch },
                              };
                            });
                          }}
                        />
                      </div>
                    )}
                  />
                </TabsContent>

                <TabsContent value="activity" className="relative min-w-0">
                  <section className="w-full min-w-0">
                    <DocumentActivityTimelineTab
                      referenceId={detail.referenceId}
                      documentNumber={formatSalesOrderNumberForDisplay(
                        detail.salesOrderNumber
                      )}
                      stageLabel="Sales Order"
                      documentKind="sales-order"
                      enabled={Boolean(detail.referenceId)}
                      focusActivityId={activityFocusId}
                      onFocusActivityHandled={clearActivityFocusFromUrl}
                    />
                  </section>
                </TabsContent>

                <TabsContent value="ledgers" className="relative min-w-0">
                  <section className="w-full min-w-0">
                    <SalesOrderLedgersTab
                      key={recordAction ?? "ledgers"}
                      referenceId={detail.referenceId}
                      partyName={partyName}
                      facilityDirectory={withKnownFacilities(
                        facilityDirectory,
                        (headerCart.data?.lines ?? []).flatMap((line) =>
                          [
                            ...line.available_facilities,
                            ...line.issued_facilities,
                          ].map((facility) => ({
                            id: facility.facility_id,
                            name: facility.facility_name,
                          }))
                        )
                      )}
                      order={detail}
                      bypassSalesReturnApproval={hasPermissionKey(
                        permissions,
                        "exclude.sales_return"
                      )}
                      bypassRefundApproval={hasPermissionKey(
                        permissions,
                        "exclude.refund"
                      )}
                      stageId={detail.salesOrderNumber}
                      recordAction={recordAction}
                      onCloseRecord={() => setRecordAction(null)}
                      onRecorded={async (message) => {
                        await refresh();
                        toast.success(message);
                      }}
                    />
                  </section>
                </TabsContent>
              </Tabs>
            </>
          )}
        </ContentArea>
      </PageContainer>

      <ConfirmationDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm sales order?"
        description="Confirm sends outstanding demand to the purchase list. Stock is not issued on confirm."
        confirmLabel="Confirm"
        busy={busy}
        onConfirm={() => {
          if (!detail) return;
          void run(
            () => confirmSalesOrder(detail.id),
            "Sales order confirmed"
          ).then((ok) => {
            if (ok) setConfirmOpen(false);
          });
        }}
      />
      <SalesOrderCancelDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        salesOrderLabel={
          detail
            ? formatSalesOrderNumberForDisplay(detail.salesOrderNumber)
            : undefined
        }
        busy={busy}
        onConfirm={async (reasonCode) => {
          if (!detail) return;
          const ok = await run(
            () => cancelSalesOrder(detail.id, reasonCode),
            "Sales order cancelled"
          );
          if (ok) setCancelOpen(false);
        }}
      />
      <CustomerDialog
        open={editCustomer !== null}
        onOpenChange={(open) => {
          if (!open) setEditCustomer(null);
        }}
        mode="edit"
        defaultValues={
          editCustomer
            ? customerToFormValues(editCustomer)
            : CUSTOMER_FORM_DEFAULTS
        }
        onSubmitForm={async (values: CustomerFormValues) => {
          if (!editCustomer) return;
          try {
            await updateCustomerById(
              editCustomer.id,
              toCustomerUpdateRequest(values)
            );
            await queryClient.invalidateQueries({
              queryKey: createQueryKey("customers"),
            });
            await customersQuery.refetch();
            setEditCustomer(null);
            toast.success("Customer updated");
          } catch (error) {
            toast.error("Could not update customer", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      <SalesOrderEditAccessDialog
        open={editAccessOpen}
        onOpenChange={setEditAccessOpen}
        reason={editReason}
        onReasonChange={setEditReason}
        busy={busy}
        onRequest={() => {
          if (!detail || !showRequestEditAccess || !editReason.trim()) return;
          void run(async () => {
            await requestApproval({
              salesOrderId: detail.id,
              reason: editReason.trim(),
            });
          }, "Edit access requested").then((ok) => {
            if (!ok) return;
            setEditAccessOpen(false);
            setEditReason("");
          });
        }}
      />
    </>
  );
}
