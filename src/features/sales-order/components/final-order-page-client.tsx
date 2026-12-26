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
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import {
  getFinalOrder,
  listSalesOrderFinalOrders,
  mapFinalOrderTally,
  submitFinalOrder,
} from "@/features/sales-order/api/sales-fulfillment";
import { useFacilityBreakdownDirectory } from "@/features/facility";
import { FinalOrderBillingTab } from "@/features/sales-order/components/final-order-billing-tab";
import { FinalOrderDetailHeaderActions } from "@/features/sales-order/components/final-order-detail-header-actions";
import { SalesOrderDetailsTab } from "@/features/sales-order/components/sales-order-details-tab";
import { SalesOrderLedgersTab } from "@/features/sales-order/components/sales-order-ledgers-tab";
import { FinalOrderStatusBadge } from "@/features/sales-order/components/final-order-status-badge";
import {
  finalOrderDetailTabQuery,
  parseFinalOrderDetailTab,
  type FinalOrderDetailTab,
} from "@/features/sales-order/model/final-order-detail-tab";
import { finalOrderQuickLinks } from "@/features/sales-order/model/final-order-quick-links";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";
import { salesDateToday } from "@/features/sales-order/model/sales-fulfillment";
import {
  salesOrderListBackupExecutivesLabel,
  salesOrderListPartyName,
  salesOrderListSalesExecutiveName,
} from "@/features/sales-order/model/sales-order-list-display";
import { salesOrderHeaderFromDetail } from "@/features/sales-order/model/sales-order-patch";
import type { SalesOrderRecordAction } from "@/features/sales-order/model/sales-order-record-actions";
import { useSalesOrder } from "@/features/sales-order/hooks/use-sales-order";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";
import { SELLING_FINAL_ORDERS_ROUTE } from "@/lib/routes/master-routes";

export function FinalOrderPageClient({
  finalOrderId,
}: {
  finalOrderId: string;
}) {
  const { hasPermission } = useAuth();
  const enabled = useAuthenticatedQueriesEnabled();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const client = useQueryClient();
  const activeTab = parseFinalOrderDetailTab(searchParams.get("tab"));
  const facilityDirectory = useFacilityBreakdownDirectory(
    enabled && activeTab === "ledgers"
  );
  const detailQuery = useQuery({
    queryKey: createQueryKey("final-orders", "detail", finalOrderId),
    queryFn: () => getFinalOrder(finalOrderId),
    enabled,
  });
  const detail = detailQuery.data;
  const salesOrderQuery = useSalesOrder(detail?.sales_order_id, enabled);
  const salesOrder = salesOrderQuery.data;
  const siblingFinalOrdersQuery = useQuery({
    queryKey: createQueryKey(
      "final-orders",
      "sales-order",
      detail?.sales_order_id ?? ""
    ),
    queryFn: () => listSalesOrderFinalOrders(detail?.sales_order_id ?? ""),
    enabled: enabled && Boolean(detail?.sales_order_id),
  });
  const quickLinks = detail
    ? finalOrderQuickLinks({
        salesOrderId: detail.sales_order_id,
        salesOrderNumber: detail.sales_order_number,
        currentFinalOrderId: detail.id,
        siblingFinalOrders: siblingFinalOrdersQuery.data?.items ?? [],
      })
    : [];
  const [invoiceNumber, setInvoiceNumber] = React.useState<string | null>(null);
  const [invoiceDate, setInvoiceDate] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [recordAction, setRecordAction] =
    React.useState<SalesOrderRecordAction | null>(null);
  const [submitOpen, setSubmitOpen] = React.useState(false);
  const savedTallyNumber = detail?.tally_invoice_no ?? "";
  const savedTallyDate = detail?.tally_invoice_date ?? "";
  const tallyNumber = invoiceNumber ?? savedTallyNumber;
  const tallyDate = invoiceDate ?? (savedTallyDate || salesDateToday());
  const dirty =
    tallyNumber !== savedTallyNumber ||
    (invoiceDate !== null &&
      invoiceDate !== (savedTallyDate || salesDateToday()));

  const setTab = (tab: FinalOrderDetailTab) => {
    router.replace(pathname + finalOrderDetailTabQuery(tab));
  };

  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: createQueryKey("final-orders") }),
      client.invalidateQueries({ queryKey: createQueryKey("sales-orders") }),
      client.invalidateQueries({ queryKey: createQueryKey("sales-ledgers") }),
      client.invalidateQueries({
        queryKey: createQueryKey("references", "quick-links"),
      }),
      client.invalidateQueries({ queryKey: createQueryKey("kanban") }),
    ]);
  };

  const saveTally = async (submit: boolean) => {
    if (busy || !detail) return false;
    setBusy(true);
    setError("");
    try {
      const saved = submit
        ? await submitFinalOrder(detail.id)
        : await mapFinalOrderTally(detail.id, {
            tally_invoice_no: tallyNumber.trim(),
            tally_invoice_date: tallyDate,
          });
      client.setQueryData(
        createQueryKey("final-orders", "detail", detail.id),
        saved
      );
      setInvoiceNumber(null);
      setInvoiceDate(null);
      await refresh();
      toast.success(submit ? "Final order invoiced" : "Tally invoice tagged");
      return true;
    } catch (failure) {
      const message = userFacingApiMessage(failure);
      setError(message);
      toast.error(message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const openRecordAction = (action: SalesOrderRecordAction) => {
    setRecordAction(action);
    setTab("ledgers");
  };

  const requestSubmit = () => {
    if (!detail) return;
    if (dirty) {
      toast.error("Save the Tally invoice before submitting.");
      return;
    }
    if (!detail.tally_invoice_no?.trim() || !detail.tally_invoice_date) {
      toast.error(
        "Please tag a Tally Invoice Number in Tally Mapper before submitting."
      );
      return;
    }
    setSubmitOpen(true);
  };

  return (
    <>
      <DashboardChrome
        title={
          detail ? (
            <DocumentHeaderStatusBadges>
              <FinalOrderStatusBadge status={detail.status} compact />
              {detail.status === "draft" && dirty ? (
                <StatusBadge status="Not saved" tone="warning" compact />
              ) : (
                <StatusBadge status="Saved" tone="success" compact />
              )}
            </DocumentHeaderStatusBadges>
          ) : (
            "Final Order"
          )
        }
        breadcrumbLastLabel={
          detail
            ? formatSalesOrderNumberForDisplay(detail.final_order_number)
            : undefined
        }
        actions={
          detail ? (
            <FinalOrderDetailHeaderActions
              status={detail.status}
              busy={busy}
              saveDisabled={!dirty || !tallyNumber.trim() || !tallyDate}
              onBack={() => router.push(SELLING_FINAL_ORDERS_ROUTE)}
              onSave={() => void saveTally(false)}
              onSubmit={requestSubmit}
              onRecordPayment={() => openRecordAction("payment")}
              onRecordReturn={
                salesOrder ? () => openRecordAction("return") : undefined
              }
              onRecordExpense={() => openRecordAction("expense")}
            />
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => router.push(SELLING_FINAL_ORDERS_ROUTE)}
            >
              Back
            </Button>
          )
        }
      />
      <PageContainer className="pb-10 md:pb-12">
        <ContentArea className="gap-6 pb-2">
          {detailQuery.isLoading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : detailQuery.isError ? (
            <ErrorState
              title="Could not load final order"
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
            <EmptyState title="Final order not found" />
          ) : (
            <Tabs
              value={activeTab}
              onValueChange={(value) => setTab(value as FinalOrderDetailTab)}
              className="w-full min-w-0 gap-4"
            >
              <DocumentQuickLinksEdgePill links={quickLinks} />
              <div className="relative w-full min-w-0 pb-3">
                <div className="flex min-w-0 flex-col gap-4">
                  <TabsList
                    variant="line"
                    className="w-max max-w-none gap-3 pr-2 sm:gap-4"
                  >
                    <TabsTrigger value="details" className="flex-none px-0">
                      Details
                    </TabsTrigger>
                    <TabsTrigger value="billing" className="flex-none px-0">
                      Billing
                    </TabsTrigger>
                    <TabsTrigger value="activity" className="flex-none px-0">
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

              <TabsContent value="details" className="relative min-w-0">
                {salesOrderQuery.isLoading ? (
                  <p className="text-muted-foreground text-sm">Loading…</p>
                ) : salesOrderQuery.isError ? (
                  <ErrorState
                    title="Could not load sales order details"
                    description={userFacingApiMessage(salesOrderQuery.error)}
                  />
                ) : salesOrder ? (
                  <SalesOrderDetailsTab
                    mode="readonly"
                    detail={salesOrder}
                    header={salesOrderHeaderFromDetail(salesOrder)}
                    partyOptions={[]}
                    executiveOptions={[]}
                    partyName={salesOrderListPartyName(salesOrder)}
                    salesExecutiveName={salesOrderListSalesExecutiveName(
                      salesOrder
                    )}
                    backupExecutiveLabel={salesOrderListBackupExecutivesLabel(
                      salesOrder
                    )}
                  />
                ) : (
                  <EmptyState title="Sales order not found" />
                )}
              </TabsContent>

              <TabsContent value="billing" className="relative min-w-0">
                <FinalOrderBillingTab
                  detail={detail}
                  tallyNumber={tallyNumber}
                  tallyDate={tallyDate}
                  busy={busy}
                  error={error}
                  dirty={dirty}
                  onTallyNumberChange={setInvoiceNumber}
                  onTallyDateChange={setInvoiceDate}
                  onTag={() => void saveTally(false)}
                />
              </TabsContent>

              <TabsContent value="activity" className="relative min-w-0">
                <section className="w-full min-w-0">
                  <DocumentActivityTimelineTab
                    referenceId={detail.reference_id}
                    documentNumber={formatSalesOrderNumberForDisplay(
                      detail.final_order_number
                    )}
                    stageLabel="Final Order"
                    documentKind="final-order"
                    enabled={Boolean(detail.reference_id)}
                  />
                </section>
              </TabsContent>

              <TabsContent value="ledgers" className="relative min-w-0">
                <SalesOrderLedgersTab
                  key={recordAction ?? "ledgers"}
                  referenceId={detail.reference_id}
                  partyName={detail.customer_name}
                  facilityDirectory={facilityDirectory}
                  order={salesOrder}
                  bypassSalesReturnApproval={hasPermission(
                    "exclude.sales_return"
                  )}
                  bypassRefundApproval={hasPermission("exclude.refund")}
                  stageId={detail.sales_order_number}
                  recordAction={recordAction}
                  onCloseRecord={() => setRecordAction(null)}
                  onRecorded={async (message) => {
                    await refresh();
                    toast.success(message);
                  }}
                />
              </TabsContent>
            </Tabs>
          )}
        </ContentArea>
      </PageContainer>
      <ConfirmationDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        title="Submit Final Order"
        description="Are you sure you want to submit this Final Order?"
        confirmLabel="Submit"
        busy={busy}
        onConfirm={() => {
          void saveTally(true).then((ok) => {
            if (ok) setSubmitOpen(false);
          });
        }}
      />
    </>
  );
}
