"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import {
  isDocumentNavigationBlocked,
  useUnsavedChangesGuard,
} from "@/features/dashboard/providers/unsaved-changes-provider";
import { createFacility } from "@/features/facility/api/create-facility";
import { listAllFacilities } from "@/features/facility/api/list-all-facilities";
import { FacilityDialog } from "@/features/facility/components/facility-dialog";
import { FACILITY_FORM_DEFAULTS } from "@/features/facility/model/facility-form.schema";
import { toFacilityCreateRequest } from "@/features/facility/model/facility-form-mappers";
import {
  CreateGrnScreen,
  type CreateGrnScreenHandle,
} from "@/features/grn/components/create-grn-screen";
import { createGrn } from "@/features/grn/api/create-grn";
import { submitGrnById } from "@/features/grn/api/submit-grn";
import { updateGrnById } from "@/features/grn/api/update-grn";
import { useGrn } from "@/features/grn/hooks/use-grn";
import { useCancelGrnMutation } from "@/features/grn/hooks/use-grn-mutations";
import { useGrnStockItemsCatalog } from "@/features/grn/hooks/use-grn-stock-items-catalog";
import { grnItemComboboxGroups } from "@/features/grn/lib/grn-item-combobox";
import { invalidateGrnListAndDetail } from "@/features/grn/lib/grn-detail-query-cache";
import {
  CREATE_GRN_FORM_ID,
  createGrnIdempotencyKey,
} from "@/features/grn/model/grn-form.schema";
import {
  formatGrnNumberForDisplay,
  formatGrnStatus,
} from "@/features/grn/model/format-grn-status";
import {
  grnDetailToFormValues,
  grnFormToCreateRequest,
  grnFormToSubmitRequest,
  grnFormToUpdateRequest,
} from "@/features/grn/model/grn-form-mappers";
import type { GrnFormValues } from "@/features/grn/model/grn-form.schema";
import { createItem } from "@/features/item/api/create-item";
import { updateItemById } from "@/features/item/api/update-item";
import { ItemDialog } from "@/features/item/components/item-dialog";
import {
  ITEM_FORM_DEFAULTS,
  type ItemFormValues,
} from "@/features/item/model/item-form.schema";
import {
  itemToFormValues,
  toItemCreateRequest,
  toItemUpdateRequest,
} from "@/features/item/model/item-form-mappers";
import type { Item } from "@/features/item/model/item.types";
import { createSupplier } from "@/features/supplier/api/create-supplier";
import { SupplierDialog } from "@/features/supplier/components/supplier-dialog";
import { useSuppliersList } from "@/features/supplier/hooks/use-suppliers-list";
import { toSupplierCreateRequest } from "@/features/supplier/model/supplier-form-mappers";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  BUYING_GRNS_ROUTE,
  buyingGrnDetailRoute,
} from "@/lib/routes/master-routes";

export type CreateGrnPageClientProps = {
  /** When set, loads an existing GRN for edit (draft) or view. */
  grnId?: string;
};

export function CreateGrnPageClient({ grnId: grnIdFromRoute }: CreateGrnPageClientProps = {}) {
  const canManage = useRequirePermission("grn.manage");
  const queryClient = useQueryClient();
  const router = useRouter();
  const grnQuery = useGrn({
    grnId: grnIdFromRoute ?? "",
    enabled: canManage && Boolean(grnIdFromRoute),
  });
  const [grnId, setGrnId] = React.useState<string | null>(grnIdFromRoute ?? null);
  const [isDirty, setIsDirty] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const idempotencyKeyRef = React.useRef<string>(createGrnIdempotencyKey());
  const grnFormRef = React.useRef<CreateGrnScreenHandle>(null);
  const [supplierCreateOpen, setSupplierCreateOpen] = React.useState(false);
  const [itemCreateOpen, setItemCreateOpen] = React.useState(false);
  const [itemCreateLineIndex, setItemCreateLineIndex] = React.useState(0);
  const [editGrnLineItem, setEditGrnLineItem] = React.useState<Item | null>(
    null
  );
  const [facilityCreateOpen, setFacilityCreateOpen] = React.useState(false);
  const [facilityCreateLineIndex, setFacilityCreateLineIndex] =
    React.useState(0);
  const [cancelGrnDialogOpen, setCancelGrnDialogOpen] = React.useState(false);
  const [submitConfirmOpen, setSubmitConfirmOpen] = React.useState(false);
  const cancelGrnMutation = useCancelGrnMutation(grnId ?? "");
  const grnHydrating =
    Boolean(grnIdFromRoute) &&
    !grnQuery.data &&
    (grnQuery.isFetching || grnQuery.isLoading);

  const headerPending =
    isSaving || isSubmitting || grnHydrating || cancelGrnMutation.isPending;

  const newGrnFormKey = React.useId();

  React.useEffect(() => {
    if (grnIdFromRoute) {
      setGrnId(grnIdFromRoute);
      return;
    }
    setGrnId(null);
    setIsDirty(false);
    idempotencyKeyRef.current = createGrnIdempotencyKey();
  }, [grnIdFromRoute]);

  const suppliersQuery = useSuppliersList({
    limit: 100,
    offset: 0,
    status: "active",
    enabled: canManage,
  });

  const stockItemsCatalog = useGrnStockItemsCatalog({ enabled: canManage });

  const facilitiesQuery = useQuery({
    queryKey: createQueryKey("facilities", "all"),
    enabled: canManage,
    queryFn: listAllFacilities,
  });

  const supplierOptions = React.useMemo(() => {
    const items = suppliersQuery.data?.items ?? [];
    return items
      .filter(
        (row) => parseMasterActiveDisabledStatus(row.status) !== "disabled"
      )
      .map((row) => ({ value: row.id, label: row.name }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [suppliersQuery.data?.items]);

  const facilityOptions = React.useMemo(() => {
    const items = facilitiesQuery.data ?? [];
    return items
      .filter(
        (row) => parseMasterActiveDisabledStatus(row.status) !== "disabled"
      )
      .map((row) => ({
        value: row.id,
        label: row.name,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [facilitiesQuery.data]);

  const defaultFacilityId = facilityOptions[0]?.value ?? "";

  const grnStockItems = stockItemsCatalog.items;

  const itemGroups = React.useMemo(
    () => grnItemComboboxGroups(grnStockItems),
    [grnStockItems]
  );

  const existingSupplierNames = React.useMemo(
    () => supplierOptions.map((row) => row.label),
    [supplierOptions]
  );

  const initialValues = React.useMemo(() => {
    if (!grnIdFromRoute || !grnQuery.data) return undefined;
    return grnDetailToFormValues(grnQuery.data);
  }, [grnIdFromRoute, grnQuery.data]);

  const isDraft =
    !grnIdFromRoute || grnQuery.data?.status?.toLowerCase() === "draft";
  const readOnly = Boolean(grnIdFromRoute && grnQuery.data && !isDraft);
  const canEditForm = !readOnly && !grnHydrating;

  const navigationBlocked = isDocumentNavigationBlocked({
    editable: canEditForm,
    hasPersistedId: Boolean(grnId),
    isDirty,
  });
  const { confirmNavigation } = useUnsavedChangesGuard(navigationBlocked);

  const invalidateSuppliersList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("suppliers", "list"),
    });
  }, [queryClient]);

  const invalidateFacilitiesCatalog = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("facilities", "all"),
    });
  }, [queryClient]);

  const onEditLineItem = React.useCallback(
    (lineIndex: number) => {
      const lines = grnFormRef.current?.getValues().lines ?? [];
      const itemId = lines[lineIndex]?.itemId?.trim() ?? "";
      if (!itemId) {
        toast.error("Select an item first");
        return;
      }
      const item = grnStockItems.find((row) => row.id === itemId) ?? null;
      if (!item) {
        toast.error("Could not load item", {
          description: "Try refreshing the page or re-select the line item.",
        });
        return;
      }
      setEditGrnLineItem(item);
    },
    [grnStockItems]
  );

  const editGrnLineItemFormDefaults = React.useMemo((): ItemFormValues => {
    if (!editGrnLineItem) return ITEM_FORM_DEFAULTS;
    return itemToFormValues(editGrnLineItem);
  }, [editGrnLineItem]);

  const invalidateGrnStockCatalog = React.useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: createQueryKey("items", "list"),
      }),
      queryClient.invalidateQueries({
        queryKey: createQueryKey("items", "grn-stock-catalog"),
      }),
    ]);
  }, [queryClient]);

  const headerTitle = React.useMemo(() => {
    const unsaved = !grnId || isDirty;
    const workflowLabel = grnQuery.data?.status
      ? formatGrnStatus(grnQuery.data.status)
      : null;
    return (
      <DocumentHeaderStatusBadges>
        {workflowLabel ? (
          <StatusBadge status={workflowLabel} compact />
        ) : null}
        {unsaved ? (
          <StatusBadge status="Not saved" tone="warning" compact />
        ) : (
          <StatusBadge status="Saved" tone="success" compact />
        )}
      </DocumentHeaderStatusBadges>
    );
  }, [grnId, isDirty, grnQuery.data?.status]);

  const breadcrumbLastLabel = React.useMemo(() => {
    const number = grnQuery.data?.grnNumber;
    if (!number?.trim()) return undefined;
    const label = formatGrnNumberForDisplay(number);
    return label === "—" ? undefined : label;
  }, [grnQuery.data?.grnNumber]);

  const onBack = React.useCallback(() => {
    confirmNavigation(() => router.push(BUYING_GRNS_ROUTE));
  }, [confirmNavigation, router]);

  const showDraftActions = Boolean(grnId) && !readOnly;

  const handleConfirmCancelGrn = React.useCallback(async () => {
    if (!grnId) return;
    try {
      await cancelGrnMutation.mutateAsync();
      toast.success("GRN cancelled");
      router.push(BUYING_GRNS_ROUTE);
    } catch (error) {
      toast.error("Could not cancel GRN", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setCancelGrnDialogOpen(false);
    }
  }, [cancelGrnMutation, grnId, router]);

  const headerActions = React.useMemo(
    () => (
      <>
        {showDraftActions ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={headerPending}
                  className="gap-1.5"
                />
              }
            >
              Actions
              <ChevronDown
                className="size-4 opacity-50"
                aria-hidden
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setCancelGrnDialogOpen(true)}
                >
                  Cancel GRN
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={headerPending}
          onClick={onBack}
        >
          Back
        </Button>
        {!readOnly ? (
          <>
            <Button
              type="submit"
              form={CREATE_GRN_FORM_ID}
              data-action="save-draft"
              variant="saveSubmit"
              size="sm"
              disabled={
                headerPending || (Boolean(grnId) && !isDirty)
              }
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Saving…
                </>
              ) : (
                "Save as Draft"
              )}
            </Button>
            <Button
              type="button"
              variant="saveSubmit"
              size="sm"
              disabled={headerPending}
              onClick={() => grnFormRef.current?.requestSubmitGrn()}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Submitting…
                </>
              ) : (
                "Submit GRN"
              )}
            </Button>
          </>
        ) : null}
      </>
    ),
    [
      grnId,
      headerPending,
      isDirty,
      isSaving,
      isSubmitting,
      onBack,
      readOnly,
      showDraftActions,
    ]
  );

  const persistDraft = React.useCallback(
    async (values: GrnFormValues) => {
      if (grnId) {
        return updateGrnById(grnId, grnFormToUpdateRequest(values));
      }
      const created = await createGrn(
        grnFormToCreateRequest(values, {
          submit: false,
          idempotencyKey: idempotencyKeyRef.current,
        })
      );
      setGrnId(created.id);
      router.replace(buyingGrnDetailRoute(created.id));
      return created;
    },
    [grnId, router]
  );

  const onSave = React.useCallback(
    async (values: GrnFormValues) => {
      setIsSaving(true);
      try {
        const saved = await persistDraft(values);
        await invalidateGrnListAndDetail(queryClient, saved.id);
        toast.success("GRN saved as draft");
      } catch (error) {
        toast.error("Could not save GRN", {
          description: userFacingApiMessage(error),
        });
        throw error;
      } finally {
        setIsSaving(false);
      }
    },
    [persistDraft, queryClient]
  );

  const onRequestSubmitGrn = React.useCallback(() => {
    if (isSubmitting) return;
    setSubmitConfirmOpen(true);
  }, [isSubmitting]);

  const onSubmitGrn = React.useCallback(
    async (values: GrnFormValues) => {
      setIsSubmitting(true);
      try {
        let affectedGrnId = grnId;
        if (!grnId) {
          const created = await createGrn(
            grnFormToCreateRequest(values, {
              submit: true,
              idempotencyKey: idempotencyKeyRef.current,
            })
          );
          affectedGrnId = created.id;
        } else {
          await updateGrnById(grnId, grnFormToUpdateRequest(values));
          await submitGrnById(grnId, grnFormToSubmitRequest(values));
        }
        await invalidateGrnListAndDetail(
          queryClient,
          affectedGrnId ?? undefined
        );
        setSubmitConfirmOpen(false);
        toast.success("GRN submitted");
        router.push(BUYING_GRNS_ROUTE);
      } catch (error) {
        toast.error("Could not submit GRN", {
          description: userFacingApiMessage(error),
        });
        throw error;
      } finally {
        setIsSubmitting(false);
      }
    },
    [grnId, queryClient, router]
  );

  if (!canManage) {
    return null;
  }

  const submitGrnConfirmation = (
    <ConfirmationDialog
      open={submitConfirmOpen}
      onOpenChange={(open) => {
        if (!isSubmitting) setSubmitConfirmOpen(open);
      }}
      title="Submit this GRN?"
      description={
        breadcrumbLastLabel
          ? `${breadcrumbLastLabel} will be submitted. Stock will be updated and this GRN can no longer be edited as a draft.`
          : "This GRN will be submitted. Stock will be updated and it can no longer be edited as a draft."
      }
      confirmLabel="Submit GRN"
      confirmVariant="saveSubmit"
      busy={isSubmitting}
      onConfirm={() => grnFormRef.current?.submitGrn()}
    />
  );

  if (grnIdFromRoute && grnQuery.isError && !grnQuery.data) {
    return (
      <>
        <DashboardChrome title="GRN" />
        <ErrorState
          title="Could not load GRN"
          description={userFacingApiMessage(grnQuery.error)}
        >
          <Button type="button" size="sm" variant="outline" onClick={onBack}>
            Back
          </Button>
        </ErrorState>
        {submitGrnConfirmation}
      </>
    );
  }

  const formKey = grnIdFromRoute ?? newGrnFormKey;

  return (
    <>
      <DashboardChrome
        breadcrumbLastLabel={breadcrumbLastLabel}
        title={headerTitle}
        actions={headerActions}
      />
      {grnHydrating ? (
        <p className="text-muted-foreground flex items-center gap-2 px-4 pb-2 text-sm sm:px-6">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Loading GRN…
        </p>
      ) : null}
      <CreateGrnScreen
        ref={grnFormRef}
        key={formKey}
        showInlineActions={false}
        readOnly={readOnly || grnHydrating}
        initialValues={initialValues}
        defaultFacilityId={defaultFacilityId}
        supplierOptions={supplierOptions}
        suppliersLoading={suppliersQuery.isLoading}
        facilityOptions={facilityOptions}
        facilitiesLoading={facilitiesQuery.isLoading}
        itemComboboxGroups={itemGroups}
        stockItems={grnStockItems}
        catalogsEnabled={stockItemsCatalog.isSuccess}
        isSaving={isSaving}
        isSubmitting={isSubmitting}
        onDirtyChange={setIsDirty}
        onCreateSupplier={
          canEditForm ? () => setSupplierCreateOpen(true) : undefined
        }
        onCreateItem={
          canEditForm
            ? (lineIndex) => {
                setItemCreateLineIndex(lineIndex);
                setItemCreateOpen(true);
              }
            : undefined
        }
        onEditLineItem={canEditForm ? onEditLineItem : undefined}
        onCreateFacility={
          canEditForm
            ? (lineIndex) => {
                setFacilityCreateLineIndex(lineIndex);
                setFacilityCreateOpen(true);
              }
            : undefined
        }
        onSave={onSave}
        onSubmitGrn={onSubmitGrn}
        onRequestSubmitGrn={onRequestSubmitGrn}
      />
      {canEditForm ? (
        <>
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
                await invalidateSuppliersList();
                await suppliersQuery.refetch();
                grnFormRef.current?.selectSupplier(created.id);
                toast.success("Supplier created");
              } catch (error) {
                toast.error("Could not create supplier", {
                  description: userFacingApiMessage(error),
                });
                throw error;
              }
            }}
          />
          <ItemDialog
            open={itemCreateOpen}
            onOpenChange={setItemCreateOpen}
            mode="create"
            defaultValues={ITEM_FORM_DEFAULTS}
            onSubmitForm={async (values) => {
              try {
                const created = await createItem(
                  toItemCreateRequest({
                    ...values,
                    isStockItem: true,
                  })
                );
                await invalidateGrnStockCatalog();
                await stockItemsCatalog.refetch();
                grnFormRef.current?.selectLineItem(
                  itemCreateLineIndex,
                  created.id
                );
                toast.success("Item created");
              } catch (error) {
                toast.error("Could not create item", {
                  description: userFacingApiMessage(error),
                });
                throw error;
              }
            }}
          />
          {editGrnLineItem ? (
            <ItemDialog
              open={Boolean(editGrnLineItem)}
              onOpenChange={(open) => {
                if (!open) setEditGrnLineItem(null);
              }}
              mode="edit"
              defaultValues={editGrnLineItemFormDefaults}
              onSubmitForm={async (values) => {
                try {
                  await updateItemById(
                    editGrnLineItem.id,
                    toItemUpdateRequest(values)
                  );
                  await invalidateGrnStockCatalog();
                  await stockItemsCatalog.refetch();
                  setEditGrnLineItem(null);
                  toast.success("Item updated");
                } catch (error) {
                  toast.error("Could not update item", {
                    description: userFacingApiMessage(error),
                  });
                  throw error;
                }
              }}
            />
          ) : null}
          <FacilityDialog
            open={facilityCreateOpen}
            onOpenChange={setFacilityCreateOpen}
            mode="create"
            defaultValues={FACILITY_FORM_DEFAULTS}
            onSubmitForm={async (values) => {
              try {
                const created = await createFacility(
                  toFacilityCreateRequest(values)
                );
                await invalidateFacilitiesCatalog();
                await facilitiesQuery.refetch();
                grnFormRef.current?.selectLineFacility(
                  facilityCreateLineIndex,
                  created.id
                );
                toast.success("Facility created");
              } catch (error) {
                toast.error("Could not create facility", {
                  description: userFacingApiMessage(error),
                });
                throw error;
              }
            }}
          />
        </>
      ) : null}
      <ConfirmationDialog
        open={cancelGrnDialogOpen}
        onOpenChange={setCancelGrnDialogOpen}
        title="Cancel this GRN?"
        description={
          breadcrumbLastLabel
            ? `Draft ${breadcrumbLastLabel} will be marked cancelled. It cannot be submitted or edited afterward.`
            : "This draft will be marked cancelled. It cannot be submitted or edited afterward."
        }
        confirmLabel="Cancel GRN"
        tone="destructive"
        busy={cancelGrnMutation.isPending}
        onConfirm={() => void handleConfirmCancelGrn()}
      />
      {submitGrnConfirmation}
    </>
  );
}