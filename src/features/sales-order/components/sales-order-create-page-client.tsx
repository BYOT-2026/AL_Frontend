"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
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
import { salesOrderItemComboboxGroups } from "@/features/sales-order/model/sales-order-item-combobox";
import { salesOrderDuplicateItemMessage } from "@/features/sales-order/model/sales-order-line-uniqueness";
import { createSalesOrder } from "@/features/sales-order/api/mutate-sales-order";
import {
  createEmptySalesOrderCartRow,
  SalesOrderCartDraftEditor,
  salesOrderCartDraftRowsToCreateLines,
  type SalesOrderCartDraftRow,
} from "@/features/sales-order/components/sales-order-cart-draft-editor";
import { SalesOrderDetailsTab } from "@/features/sales-order/components/sales-order-details-tab";
import { SalesOrderUnissuedCartShell } from "@/features/sales-order/components/sales-order-unissued-cart-shell";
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
import { sellingSalesOrderDetailRoute } from "@/lib/routes/master-routes";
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

  const save = async () => {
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
      toast.success("Sales order saved as draft");
      router.push(sellingSalesOrderDetailRoute(created.id));
    } catch (error) {
      toast.error("Could not create sales order", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setSaving(false);
    }
  };

  if (isBootstrapping) {
    return null;
  }

  return (
    <>
      <DashboardChrome
        title="New sales order"
        actions={
          <Button
            type="button"
            variant="saveSubmit"
            size="sm"
            onClick={() => void save()}
            disabled={saving}
          >
            {saving ? "Saving…" : "Save draft"}
          </Button>
        }
      />
      <PageContainer>
        <ContentArea className="gap-6">
          <Tabs
            value={activeTab}
            onValueChange={(value) => setTab(value as SalesOrderDetailTab)}
            className="w-full min-w-0 gap-4"
          >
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
              <SalesOrderUnissuedCartShell>
                <SalesOrderCartDraftEditor
                  rows={cartRows}
                  itemGroups={itemGroups}
                  itemsById={itemsById}
                  onRowsChange={setCartRows}
                />
              </SalesOrderUnissuedCartShell>
            </TabsContent>

            <TabsContent value="activity" className="relative min-w-0">
              <DocumentActivityTimelineTab
                referenceId={null}
                documentNumber={null}
                stageLabel="Sales Order"
                documentKind="sales-order"
                enabled={false}
              />
            </TabsContent>

            <TabsContent value="ledgers" className="relative min-w-0">
              <EmptyState
                title="No ledger entries"
                description="Ledger links for this sales order are not available in Phase 1."
              />
            </TabsContent>
          </Tabs>
        </ContentArea>
      </PageContainer>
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
