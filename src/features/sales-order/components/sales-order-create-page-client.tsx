"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentActivityTimelineTab } from "@/features/activity";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { createCustomer } from "@/features/customer/api/create-customer";
import { CustomerDialog } from "@/features/customer/components/customer-dialog";
import {
  CUSTOMER_FORM_DEFAULTS,
  type CustomerFormValues,
} from "@/features/customer/model/customer-form.schema";
import { updateCustomerById } from "@/features/customer/api/update-customer";
import {
  customerToFormValues,
  toCustomerCreateRequest,
  toCustomerUpdateRequest,
} from "@/features/customer/model/customer-form-mappers";
import type { Customer } from "@/features/customer/model/customer.types";
import { parseEnquiryPartyValue } from "@/features/enquiry/model/enquiry-form.schema";
import { useCustomersList } from "@/features/customer/hooks/use-customers-list";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import { defaultSalesExecutiveIdForAuthUser } from "@/features/enquiry/model/enquiry-form.schema";
import type { Item } from "@/features/item/model/item.types";
import { listAllItems } from "@/features/item/api/list-all-items";
import { listInventory, type InventoryItem } from "@/features/inventory";
import { useFacilityBreakdownDirectory } from "@/features/facility";
import { salesOrderItemComboboxGroups } from "@/features/sales-order/model/sales-order-item-combobox";
import { salesOrderDuplicateItemMessage } from "@/features/sales-order/model/sales-order-line-uniqueness";
import {
  confirmSalesOrder,
  createSalesOrder,
} from "@/features/sales-order/api/mutate-sales-order";
import {
  createEmptySalesOrderCartRow,
  salesOrderCartDraftRowsToCreateLines,
  type SalesOrderCartDraftRow,
} from "@/features/sales-order/components/sales-order-cart-draft-editor";
import { SalesOrderDetailHeaderActions } from "@/features/sales-order/components/sales-order-detail-header-actions";
import { SalesOrderDetailsTab } from "@/features/sales-order/components/sales-order-details-tab";
import { SalesOrderLedgersTab } from "@/features/sales-order/components/sales-order-ledgers-tab";
import { SalesOrderStatusBadge } from "@/features/sales-order/components/sales-order-status-badge";
import { SalesOrderUnsavedCartPanel } from "@/features/sales-order/components/sales-order-unsaved-cart-panel";
import {
  parseSalesOrderDetailTab,
  salesOrderDetailTabQuery,
  type SalesOrderDetailTab,
} from "@/features/sales-order/model/sales-order-detail-tab";
import {
  SALES_ORDER_HEADER_DEFAULTS,
  salesOrderCreateHeaderError,
  salesOrderPartyIds,
  type SalesOrderHeaderValues,
} from "@/features/sales-order/model/sales-order-header";
import { useUsersList } from "@/features/users/hooks/use-users-list";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import {
  SELLING_SALES_ORDERS_ROUTE,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

export function SalesOrderCreatePageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const { isBootstrapping, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const activeTab = parseSalesOrderDetailTab(searchParams.get("tab"));
  const [header, setHeader] = React.useState<SalesOrderHeaderValues>(
    SALES_ORDER_HEADER_DEFAULTS
  );
  const [cartRows, setCartRows] = React.useState<SalesOrderCartDraftRow[]>([
    createEmptySalesOrderCartRow(),
  ]);
  const [createCustomerOpen, setCreateCustomerOpen] = React.useState(false);
  const [editCustomer, setEditCustomer] = React.useState<Customer | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const facilityDirectory = useFacilityBreakdownDirectory(queriesEnabled);

  const customersQuery = useCustomersList({
    limit: 100,
    offset: 0,
    status: "active",
    enabled: queriesEnabled,
  });
  const usersQuery = useUsersList({
    enabled: queriesEnabled,
    limit: 100,
    offset: 0,
    status: "active",
  });
  const itemsQuery = useQuery({
    queryKey: createQueryKey("items", "sales-order-create"),
    enabled: queriesEnabled,
    queryFn: () => listAllItems(),
  });
  const inventoryQuery = useQuery({
    queryKey: createQueryKey("inventory", "sales-order-create"),
    enabled: queriesEnabled,
    queryFn: async () => {
      const items: InventoryItem[] = [];
      let offset = 0;
      for (;;) {
        const page = await listInventory({
          limit: 100,
          offset,
          include_zero: true,
          status: "active",
        });
        items.push(...page.items);
        if (page.items.length === 0 || items.length >= page.total) return items;
        offset += page.items.length;
      }
    },
  });

  const partyOptions = React.useMemo((): EnquiryPartyOption[] => {
    const customers =
      customersQuery.data?.items
        .filter(
          (row) => parseMasterActiveDisabledStatus(row.status) === "active"
        )
        .map((row) => ({
          value: `customer:${row.id}`,
          label: row.name,
          mobile: row.phone,
          typeLabel: "Customer" as const,
        })) ?? [];
    return customers;
  }, [customersQuery.data?.items]);

  const executiveOptions = React.useMemo(
    () =>
      (usersQuery.data?.users ?? []).map((userRow) => ({
        value: userRow.id,
        label:
          [userRow.firstName, userRow.lastName].filter(Boolean).join(" ") ||
          userRow.username,
      })),
    [usersQuery.data?.users]
  );

  const preferredSalesExecutiveId = defaultSalesExecutiveIdForAuthUser(
    user?.id,
    executiveOptions
  );
  const headerWithDefaultExecutive =
    header.salesExecutiveId.trim() === "" && preferredSalesExecutiveId
      ? { ...header, salesExecutiveId: preferredSalesExecutiveId }
      : header;

  const setTab = (tab: SalesOrderDetailTab) => {
    router.replace(`${pathname}${salesOrderDetailTabQuery(tab)}`, {
      scroll: false,
    });
  };

  const patchHeader = (patch: Partial<SalesOrderHeaderValues>) => {
    setHeader((prev) => ({ ...prev, ...patch }));
  };

  const onEditParty = React.useCallback(() => {
    const party = parseEnquiryPartyValue(header.partyValue);
    if (!party || party.kind !== "customer") {
      toast.error("Select a customer first");
      return;
    }
    const customer =
      customersQuery.data?.items.find((row) => row.id === party.id) ?? null;
    if (!customer) {
      toast.error("Could not load customer", {
        description: "Try refreshing or re-select the party.",
      });
      return;
    }
    setEditCustomer(customer);
  }, [customersQuery.data?.items, header.partyValue]);

  const itemGroups = React.useMemo(
    () => salesOrderItemComboboxGroups(itemsQuery.data ?? []),
    [itemsQuery.data]
  );

  const itemsById = React.useMemo(() => {
    const map = new Map<string, Item>();
    for (const item of itemsQuery.data ?? []) {
      map.set(item.id, item);
    }
    return map;
  }, [itemsQuery.data]);
  const inventoryByItemId = React.useMemo(() => {
    const map = new Map<string, InventoryItem>();
    for (const item of inventoryQuery.data ?? []) {
      map.set(item.itemId, item);
    }
    return map;
  }, [inventoryQuery.data]);

  const persist = async (confirmAfterSave: boolean) => {
    const headerError = salesOrderCreateHeaderError(headerWithDefaultExecutive);
    if (headerError) {
      toast.error(headerError);
      setTab("details");
      return;
    }
    const lines = salesOrderCartDraftRowsToCreateLines(cartRows);
    if (lines.length === 0) {
      toast.error("Add at least one line with item, quantity, and price.");
      setTab("sales-cart");
      return;
    }
    const duplicateMessage = salesOrderDuplicateItemMessage(
      cartRows.map((row) => row.itemId)
    );
    if (duplicateMessage) {
      toast.error(duplicateMessage);
      setTab("sales-cart");
      return;
    }
    const partyIds = salesOrderPartyIds(headerWithDefaultExecutive.partyValue);
    setSaving(true);
    try {
      const created = await createSalesOrder({
        customerId: partyIds.customerId,
        leadId: partyIds.leadId,
        mobileNumber: headerWithDefaultExecutive.mobile.trim(),
        referredBy: headerWithDefaultExecutive.referredBy,
        salesExecutiveId: headerWithDefaultExecutive.salesExecutiveId,
        backupExecutiveIds: headerWithDefaultExecutive.backupExecutiveIds,
        isPosSale: headerWithDefaultExecutive.isPosSale,
        lines,
      });
      if (confirmAfterSave) {
        try {
          await confirmSalesOrder(created.id);
          toast.success("Sales order confirmed");
        } catch (error) {
          toast.error(userFacingApiMessage(error));
        }
      } else {
        toast.success("Sales order saved as draft");
      }
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("kanban"),
      });
      router.push(
        `${sellingSalesOrderDetailRoute(created.id)}${salesOrderDetailTabQuery(activeTab)}`
      );
    } catch (error) {
      toast.error("Could not create sales order", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setSaving(false);
      setConfirmOpen(false);
    }
  };
  const requireSavedOrder = (action: string) => {
    toast.error(`Save this sales order before ${action}.`);
  };

  if (isBootstrapping) {
    return null;
  }

  return (
    <>
      <DashboardChrome
        title={
          <DocumentHeaderStatusBadges>
            <SalesOrderStatusBadge status="draft" compact />
            <StatusBadge status="Not saved" tone="warning" compact />
          </DocumentHeaderStatusBadges>
        }
        actions={
          <SalesOrderDetailHeaderActions
            status="draft"
            busy={saving}
            showRequestEditAccess={false}
            showSave
            onSave={() => void persist(false)}
            onConfirm={() => setConfirmOpen(true)}
            onBack={() => router.push(SELLING_SALES_ORDERS_ROUTE)}
            onCancel={() => router.push(SELLING_SALES_ORDERS_ROUTE)}
            onRequestEditAccess={() => undefined}
            onRecordPayment={() => requireSavedOrder("recording a payment")}
            onRecordReturn={() => requireSavedOrder("recording a return")}
            onRecordExpense={() => requireSavedOrder("recording an expense")}
          />
        }
      />
      <PageContainer className="pb-10 md:pb-12">
        <ContentArea className="gap-6 pb-2">
          <Tabs
            value={activeTab}
            onValueChange={(value) => setTab(value as SalesOrderDetailTab)}
            className="w-full min-w-0 gap-4"
          >
            <div className="relative w-full min-w-0 pb-3">
              <div className="-mx-1 min-w-0 [scrollbar-width:none] overflow-x-auto overscroll-x-contain px-1 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <TabsList
                  variant="line"
                  className="w-max max-w-none gap-3 pr-2 sm:gap-4"
                >
                  <TabsTrigger value="details" className="flex-none px-0">
                    Details
                  </TabsTrigger>
                  <TabsTrigger value="sales-cart" className="flex-none px-0">
                    Sales Cart
                  </TabsTrigger>
                  <TabsTrigger value="activity" className="flex-none px-0">
                    <span className="sm:hidden">Activity</span>
                    <span className="hidden sm:inline">Activity Timeline</span>
                  </TabsTrigger>
                  <TabsTrigger value="ledgers" className="flex-none px-0">
                    Ledgers
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>

            <TabsContent value="details" className="relative min-w-0">
              <SalesOrderDetailsTab
                mode="editable"
                header={headerWithDefaultExecutive}
                onHeaderChange={patchHeader}
                partyOptions={partyOptions}
                partyOptionsLoading={customersQuery.isLoading}
                executiveOptions={executiveOptions}
                executivesLoading={usersQuery.isLoading}
                customersOnlyParty
                onNewCustomer={() => setCreateCustomerOpen(true)}
                onEditParty={onEditParty}
              />
            </TabsContent>

            <TabsContent value="sales-cart" className="relative min-w-0">
              <SalesOrderUnsavedCartPanel
                rows={cartRows}
                itemGroups={itemGroups}
                itemsById={itemsById}
                inventoryByItemId={
                  inventoryQuery.isSuccess ? inventoryByItemId : undefined
                }
                facilityDirectory={facilityDirectory}
                inventoryError={
                  inventoryQuery.isError ? inventoryQuery.error : undefined
                }
                onRetryInventory={() => void inventoryQuery.refetch()}
                onRowsChange={setCartRows}
              />
            </TabsContent>

            <TabsContent value="activity" className="relative min-w-0">
              <section className="w-full min-w-0">
                <DocumentActivityTimelineTab
                  referenceId={null}
                  documentNumber={null}
                  stageLabel="Sales Order"
                  documentKind="sales-order"
                  enabled={false}
                />
              </section>
            </TabsContent>

            <TabsContent value="ledgers" className="relative min-w-0">
              <section className="w-full min-w-0">
                <SalesOrderLedgersTab
                  referenceId={null}
                  facilityDirectory={facilityDirectory}
                />
              </section>
            </TabsContent>
          </Tabs>
        </ContentArea>
      </PageContainer>
      <ConfirmationDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm sales order?"
        description="Confirm sends outstanding demand to the purchase list. Stock is not issued on confirm."
        confirmLabel="Confirm"
        busy={saving}
        onConfirm={() => void persist(true)}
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
            const updated = await updateCustomerById(
              editCustomer.id,
              toCustomerUpdateRequest(values)
            );
            await queryClient.invalidateQueries({
              queryKey: createQueryKey("customers"),
            });
            await customersQuery.refetch();
            patchHeader({
              partyValue: `customer:${updated.id}`,
              mobile: updated.phone,
              partyTypeLabel: "Customer",
            });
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
      <CustomerDialog
        open={createCustomerOpen}
        onOpenChange={setCreateCustomerOpen}
        mode="create"
        defaultValues={CUSTOMER_FORM_DEFAULTS}
        onSubmitForm={async (values: CustomerFormValues) => {
          try {
            const created = await createCustomer(
              toCustomerCreateRequest(values)
            );
            await queryClient.invalidateQueries({
              queryKey: createQueryKey("customers"),
            });
            await customersQuery.refetch();
            patchHeader({
              partyValue: `customer:${created.id}`,
              mobile: created.phone,
              partyTypeLabel: "Customer",
            });
            setCreateCustomerOpen(false);
            toast.success("Customer created");
          } catch (error) {
            toast.error("Could not create customer", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
    </>
  );
}
