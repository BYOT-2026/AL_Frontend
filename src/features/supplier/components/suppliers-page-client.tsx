"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { createSupplier } from "@/features/supplier/api/create-supplier";
import { updateSupplierById } from "@/features/supplier/api/update-supplier";
import { SupplierDialog } from "@/features/supplier/components/supplier-dialog";
import { SuppliersScreen } from "@/features/supplier/components/suppliers-screen";
import { useSupplier } from "@/features/supplier/hooks/use-supplier";
import { useSuppliersList } from "@/features/supplier/hooks/use-suppliers-list";
import { patchSuppliersListCache } from "@/features/supplier/lib/patch-suppliers-list-cache";
import {
  supplierToFormValues,
  toSupplierCreateRequest,
  toSupplierUpdateRequest,
} from "@/features/supplier/model/supplier-form-mappers";
import { SUPPLIER_FORM_DEFAULTS } from "@/features/supplier/model/supplier-form.schema";
import {
  parseSuppliersListUrl,
  suppliersListApiStatus,
  suppliersListOffset,
  suppliersListUrlPatch,
  type SuppliersListViewFilter,
} from "@/features/supplier/model/suppliers-list-url";
import type { Supplier } from "@/features/supplier/model/supplier.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 350;

export function SuppliersPageClient() {
  const canManage = useRequirePermission("suppliers.manage");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseSuppliersListUrl(searchParams),
    [searchParams]
  );
  const offset = suppliersListOffset(urlState.page, PAGE_SIZE);

  const [searchInput, setSearchInput] = React.useState(urlState.q);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editSupplier, setEditSupplier] = React.useState<Supplier | null>(null);

  React.useEffect(() => {
    setSearchInput(urlState.q);
  }, [urlState.q]);

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + suppliersListUrlPatch(next));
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

  const listQuery = useSuppliersList({
    limit: PAGE_SIZE,
    offset,
    status: suppliersListApiStatus(urlState.statusView),
    q: urlState.q || undefined,
    enabled: canManage,
  });

  const invalidateList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("suppliers", "list"),
    });
  }, [queryClient]);

  const editSupplierId =
    editOpen && editSupplier ? editSupplier.id : "";

  const editSupplierQuery = useSupplier({
    supplierId: editSupplierId,
    enabled: canManage && editOpen && editSupplierId.length > 0,
  });

  const openEdit = React.useCallback((supplier: Supplier) => {
    setEditSupplier(supplier);
    setEditOpen(true);
  }, []);

  const editSupplierFormDefaults = React.useMemo(() => {
    const source = editSupplierQuery.data ?? editSupplier;
    return source ? supplierToFormValues(source) : undefined;
  }, [editSupplier, editSupplierQuery.data]);

  const listItems = listQuery.data?.items ?? [];
  const suppliersForTable = React.useMemo(() => {
    const wantDisabled = urlState.statusView === "disabled";
    return listItems.filter((row) => {
      const isDisabled =
        parseMasterActiveDisabledStatus(row.status) === "disabled";
      return wantDisabled ? isDisabled : !isDisabled;
    });
  }, [listItems, urlState.statusView]);

  const suppliersTotal =
    suppliersForTable.length !== listItems.length
      ? suppliersForTable.length
      : (listQuery.data?.total ?? 0);

  if (!canManage) {
    return null;
  }

  return (
    <>
      <DashboardChrome
        title="Suppliers"
        actions={
          canManage ? (
            <Button
              type="button"
              size="sm"
              variant="saveSubmit"
              onClick={() => setCreateOpen(true)}
            >
              + New Supplier
            </Button>
          ) : null
        }
      />
      <SuppliersScreen
        suppliers={suppliersForTable}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={suppliersTotal}
        offset={listQuery.data?.offset ?? offset}
        limit={listQuery.data?.limit ?? PAGE_SIZE}
        onPageChange={(nextOffset) =>
          replaceListUrl({ page: Math.floor(nextOffset / PAGE_SIZE) + 1 })
        }
        onEditSupplier={canManage ? openEdit : undefined}
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: SuppliersListViewFilter) =>
          replaceListUrl({ statusView, page: 1 })
        }
      />
      {canManage ? (
        <>
          <SupplierDialog
            open={createOpen}
            onOpenChange={setCreateOpen}
            mode="create"
            onSubmitForm={async (values) => {
              try {
                await createSupplier(toSupplierCreateRequest(values));
                await invalidateList();
                toast.success("Supplier created");
              } catch (error) {
                toast.error("Could not create supplier", {
                  description: userFacingApiMessage(error),
                });
                throw error;
              }
            }}
          />
          {editOpen && editSupplier ? (
            <SupplierDialog
              open={editOpen}
              onOpenChange={setEditOpen}
              mode="edit"
              defaultValues={editSupplierFormDefaults ?? SUPPLIER_FORM_DEFAULTS}
              uniquenessIgnoreName={editSupplier.name}
              onSubmitForm={async (values) => {
                try {
                  const body = toSupplierUpdateRequest(values);
                  const updated = await updateSupplierById(
                    editSupplier.id,
                    body
                  );
                  await queryClient.refetchQueries({
                    queryKey: createQueryKey("suppliers", "list"),
                    exact: false,
                  });
                  patchSuppliersListCache(
                    queryClient,
                    editSupplier.id,
                    updated
                  );
                  queryClient.setQueryData(
                    createQueryKey(
                      "suppliers",
                      "detail",
                      editSupplier.id
                    ),
                    updated
                  );
                  const nextStatus = body.status;
                  if (nextStatus === "disabled" && urlState.statusView === "active") {
                    replaceListUrl({ statusView: "disabled", page: 1 });
                  } else if (
                    nextStatus === "active" &&
                    urlState.statusView === "disabled"
                  ) {
                    replaceListUrl({ statusView: "active", page: 1 });
                  }
                  toast.success("Supplier updated");
                } catch (error) {
                  toast.error("Could not update supplier", {
                    description: userFacingApiMessage(error),
                  });
                  throw error;
                }
              }}
            />
          ) : null}
        </>
      ) : null}
    </>
  );
}