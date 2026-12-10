"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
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
import type { CustomerFormValues } from "@/features/customer/model/customer-form.schema";
import {
  customersListOffset,
  customersListUrlPatch,
  parseCustomersListUrl,
} from "@/features/customer/model/customers-list-url";
import type { Customer } from "@/features/customer/model/customer.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 400;

export function CustomersPageClient() {
  const canView = useRequirePermission("master.view");
  const { hasPermission, isBootstrapping } = useAuth();
  const canEdit = !isBootstrapping && hasPermission("master.edit");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseCustomersListUrl(searchParams),
    [searchParams]
  );
  const offset = customersListOffset(urlState.page, PAGE_SIZE);

  const [searchDraft, setSearchDraft] = React.useState(urlState.q);
  React.useEffect(() => {
    setSearchDraft(urlState.q);
  }, [urlState.q]);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchDraft === urlState.q) return;
      const href =
        pathname +
        customersListUrlPatch({
          page: 1,
          q: searchDraft,
        });
      router.replace(href);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, router, searchDraft, urlState.q]);

  const listQuery = useCustomersList({
    limit: PAGE_SIZE,
    offset,
    q: urlState.q || undefined,
    enabled: canView,
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<"create" | "edit">("create");
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);

  const replaceListUrl = React.useCallback(
    (page: number) => {
      const href =
        pathname +
        customersListUrlPatch({
          page,
          q: urlState.q,
        });
      router.replace(href);
    },
    [pathname, router, urlState.q]
  );

  const invalidateList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("customers", "list"),
    });
  }, [queryClient]);

  const headerActions = canEdit ? (
    <Button
      type="button"
      size="sm"
      variant="saveSubmit"
      className="max-md:px-2.5"
      onClick={() => {
        setDialogMode("create");
        setEditingCustomer(null);
        setDialogOpen(true);
      }}
    >
      <span className="md:hidden">New</span>
      <span className="hidden md:inline">+ New Customer</span>
    </Button>
  ) : null;

  const dialogDefaults: CustomerFormValues | undefined = editingCustomer
    ? customerToFormValues(editingCustomer)
    : undefined;

  if (!canView) return null;

  return (
    <>
      <DashboardChrome title="Customers" actions={headerActions} />
      <CustomersScreen
        customers={listQuery.data?.items ?? []}
        searchQuery={searchDraft}
        onSearchQueryChange={setSearchDraft}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={listQuery.data?.total ?? 0}
        offset={listQuery.data?.offset ?? offset}
        limit={listQuery.data?.limit ?? PAGE_SIZE}
        onPageChange={(nextOffset) =>
          replaceListUrl(Math.floor(nextOffset / PAGE_SIZE) + 1)
        }
        onEditCustomer={
          canEdit
            ? (customer) => {
                setDialogMode("edit");
                setEditingCustomer(customer);
                setDialogOpen(true);
              }
            : undefined
        }
      />
      {dialogOpen ? (
        <CustomerDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          mode={dialogMode}
          defaultValues={dialogDefaults}
          onSubmitForm={async (values) => {
            try {
              if (dialogMode === "create") {
                await createCustomer(toCustomerCreateRequest(values));
                toast.success("Customer created");
              } else if (editingCustomer) {
                await updateCustomerById(
                  editingCustomer.id,
                  toCustomerUpdateRequest(values)
                );
                toast.success("Customer updated");
              }
              await invalidateList();
            } catch (error) {
              toast.error(
                dialogMode === "create"
                  ? "Could not create customer"
                  : "Could not update customer",
                { description: userFacingApiMessage(error) }
              );
              throw error;
            }
          }}
        />
      ) : null}
    </>
  );
}