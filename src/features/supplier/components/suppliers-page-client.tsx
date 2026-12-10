"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { createSupplier } from "@/features/supplier/api/create-supplier";
import { updateSupplierById } from "@/features/supplier/api/update-supplier";
import { SupplierDialog } from "@/features/supplier/components/supplier-dialog";
import { SuppliersScreen } from "@/features/supplier/components/suppliers-screen";
import { useSuppliersList } from "@/features/supplier/hooks/use-suppliers-list";
import {
  supplierToFormValues,
  toSupplierCreateRequest,
  toSupplierUpdateRequest,
} from "@/features/supplier/model/supplier-form-mappers";
import type { SupplierFormValues } from "@/features/supplier/model/supplier-form.schema";
import {
  parseSuppliersListUrl,
  suppliersListOffset,
  suppliersListUrlPatch,
} from "@/features/supplier/model/suppliers-list-url";
import type { Supplier } from "@/features/supplier/model/supplier.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 400;

export function SuppliersPageClient() {
  const canView = useRequirePermission("master.view");
  const { hasPermission, isBootstrapping } = useAuth();
  const canEdit = !isBootstrapping && hasPermission("master.edit");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseSuppliersListUrl(searchParams),
    [searchParams]
  );
  const offset = suppliersListOffset(urlState.page, PAGE_SIZE);

  const [searchDraft, setSearchDraft] = React.useState(urlState.q);
  React.useEffect(() => {
    setSearchDraft(urlState.q);
  }, [urlState.q]);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchDraft === urlState.q) return;
      const href =
        pathname +
        suppliersListUrlPatch({
          page: 1,
          q: searchDraft,
        });
      router.replace(href);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, router, searchDraft, urlState.q]);

  const listQuery = useSuppliersList({
    limit: PAGE_SIZE,
    offset,
    q: urlState.q || undefined,
    enabled: canView,
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<"create" | "edit">("create");
  const [editingSupplier, setEditingSupplier] = React.useState<Supplier | null>(null);

  const replaceListUrl = React.useCallback(
    (page: number) => {
      const href =
        pathname +
        suppliersListUrlPatch({
          page,
          q: urlState.q,
        });
      router.replace(href);
    },
    [pathname, router, urlState.q]
  );

  const invalidateList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("suppliers", "list"),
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
        setEditingSupplier(null);
        setDialogOpen(true);
      }}
    >
      <span className="md:hidden">New</span>
      <span className="hidden md:inline">+ New Supplier</span>
    </Button>
  ) : null;

  const dialogDefaults: SupplierFormValues | undefined = editingSupplier
    ? supplierToFormValues(editingSupplier)
    : undefined;

  if (!canView) return null;

  return (
    <>
      <DashboardChrome title="Suppliers" actions={headerActions} />
      <SuppliersScreen
        suppliers={listQuery.data?.items ?? []}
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
        onEditSupplier={
          canEdit
            ? (supplier) => {
                setDialogMode("edit");
                setEditingSupplier(supplier);
                setDialogOpen(true);
              }
            : undefined
        }
      />
      {dialogOpen ? (
        <SupplierDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          mode={dialogMode}
          defaultValues={dialogDefaults}
          onSubmitForm={async (values) => {
            try {
              if (dialogMode === "create") {
                await createSupplier(toSupplierCreateRequest(values));
                toast.success("Supplier created");
              } else if (editingSupplier) {
                await updateSupplierById(
                  editingSupplier.id,
                  toSupplierUpdateRequest(values)
                );
                toast.success("Supplier updated");
              }
              await invalidateList();
            } catch (error) {
              toast.error(
                dialogMode === "create"
                  ? "Could not create supplier"
                  : "Could not update supplier",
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