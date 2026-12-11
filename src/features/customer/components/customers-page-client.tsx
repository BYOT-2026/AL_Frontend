"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { createCustomer } from "@/features/customer/api/create-customer";
import { updateCustomerById } from "@/features/customer/api/update-customer";
import { CustomerDialog } from "@/features/customer/components/customer-dialog";
import { CustomersScreen } from "@/features/customer/components/customers-screen";
import { useCustomersList } from "@/features/customer/hooks/use-customers-list";
import {
  customerToFormValues,
  toCustomerCreateRequest,
  toCustomerUpdateRequest,
} from "@/features/customer/model/customer-form-mappers";
import {
  customersListApiStatus,
  customersListOffset,
  customersListUrlPatch,
  parseCustomersListUrl,
  type CustomersListViewFilter,
} from "@/features/customer/model/customers-list-url";
import type { Customer } from "@/features/customer/model/customer.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 350;

export function CustomersPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseCustomersListUrl(searchParams),
    [searchParams]
  );
  const offset = customersListOffset(urlState.page, PAGE_SIZE);

  const [searchInput, setSearchInput] = React.useState(urlState.q);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editCustomer, setEditCustomer] = React.useState<Customer | null>(null);

  React.useEffect(() => {
    setSearchInput(urlState.q);
  }, [urlState.q]);

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + customersListUrlPatch(next));
    },
    [pathname, router, urlState]
  );

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      if (searchInput.trim() === urlState.q.trim()) return;
      replaceListUrl({ page: 1, q: searchInput.trim() });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [replaceListUrl, searchInput, urlState.q]);

  const listQuery = useCustomersList({
    limit: PAGE_SIZE,
    offset,
    status: customersListApiStatus(urlState.statusView),
    q: urlState.q || undefined,
    enabled: queriesEnabled,
  });

  const invalidateList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("customers", "list"),
    });
  }, [queryClient]);

  const openEdit = React.useCallback((customer: Customer) => {
    setEditCustomer(customer);
    setEditOpen(true);
  }, []);

  return (
    <>
      <DashboardChrome
        title="Customers"
        actions={
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            onClick={() => setCreateOpen(true)}
          >
            + New Customer
          </Button>
        }
      />
      <CustomersScreen
        customers={listQuery.data?.items ?? []}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={listQuery.data?.total ?? 0}
        offset={listQuery.data?.offset ?? offset}
        limit={listQuery.data?.limit ?? PAGE_SIZE}
        onPageChange={(nextOffset) =>
          replaceListUrl({ page: Math.floor(nextOffset / PAGE_SIZE) + 1 })
        }
        onEditCustomer={openEdit}
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: CustomersListViewFilter) =>
          replaceListUrl({ statusView, page: 1 })
        }
      />
      <CustomerDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmitForm={async (values) => {
          try {
            await createCustomer(toCustomerCreateRequest(values));
            await invalidateList();
            toast.success("Customer created");
          } catch (error) {
            toast.error("Could not create customer", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      {editOpen && editCustomer ? (
        <CustomerDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          mode="edit"
          defaultValues={customerToFormValues(editCustomer)}
          onSubmitForm={async (values) => {
            try {
              await updateCustomerById(
                editCustomer.id,
                toCustomerUpdateRequest(values)
              );
              await invalidateList();
              toast.success("Customer updated");
            } catch (error) {
              toast.error("Could not update customer", {
                description: userFacingApiMessage(error),
              });
              throw error;
            }
          }}
        />
      ) : null}
    </>
  );
}