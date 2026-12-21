"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type UseFormSetValue,
} from "react-hook-form";

import { TableSerialCell, TableSerialHead } from "@/components/shared/table-serial-column";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ItemCombobox,
  type ItemComboboxGroup,
} from "@/components/erp/item-combobox";
import {
  AdjustmentTagSelect,
  adjustmentTagAllowedForContext,
  type AdjustmentTagSelectContext,
} from "@/features/stock-adjustment/components/adjustment-tag-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createFacility } from "@/features/facility/api/create-facility";
import { listAllFacilities } from "@/features/facility/api/list-all-facilities";
import { FacilityDialog } from "@/features/facility/components/facility-dialog";
import { FacilitySearchableSelect } from "@/features/facility/components/facility-searchable-select";
import { FACILITY_FORM_DEFAULTS } from "@/features/facility/model/facility-form.schema";
import { toFacilityCreateRequest } from "@/features/facility/model/facility-form-mappers";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { createItem } from "@/features/item/api/create-item";
import { ItemDialog } from "@/features/item/components/item-dialog";
import { useStockWriteItemsCatalog } from "@/features/item/hooks/use-stock-write-items-catalog";
import { ITEM_FORM_DEFAULTS } from "@/features/item/model/item-form.schema";
import { toItemCreateRequest } from "@/features/item/model/item-form-mappers";
import { formatItemStatus } from "@/features/item/model/format-item-status";
import { useAdjustmentTagOptions } from "@/features/stock-adjustment/hooks/use-adjustment-tag-options";
import type { StockAdjustmentBatchResult } from "@/features/stock-adjustment/api/create-stock-adjustments-batch";
import type { StockAdjustmentCreateRequest } from "@/features/stock-adjustment/model/stock-adjustment.types";
import {
  buildInventoryOnHandLookup,
  resolveOnHandQty,
  type InventoryOnHandLookup,
} from "@/features/stock-adjustment/lib/inventory-on-hand-lookup";
import {
  clearStockAdjustmentDraft,
  readStockAdjustmentDraft,
  writeStockAdjustmentDraft,
} from "@/features/stock-adjustment/lib/stock-adjustment-draft-session";
import { stockAdjustmentItemComboboxGroups } from "@/features/stock-adjustment/lib/stock-adjustment-item-combobox";
import {
  activeStockAdjustmentLines,
  createEmptyStockAdjustmentLine,
  STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE,
  stockAdjustmentBatchFormDefaults,
  stockAdjustmentBatchFormSchema,
  stockAdjustmentBatchHasInvalidAfterQty,
  stockAdjustmentLineToCreateRequest,
  type StockAdjustmentBatchFormValues,
} from "@/features/stock-adjustment/model/stock-adjustment-batch.schema";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import { focusFirstError } from "@/lib/forms/focus";
import {
  buildItemCatalogStatusLookup,
  resolveItemCatalogStatus,
  type ItemCatalogStatusLookup,
} from "@/lib/inventory/item-catalog-status-lookup";
import {
  formatInventoryDeferredQtyForDisplay,
  formatInventoryQtyForDisplay,
} from "@/lib/inventory/format-inventory-qty";
import {
  inventoryQtyDelta,
  isZeroInventoryQty,
  sanitizePositiveInventoryQtyInput,
} from "@/lib/inventory/inventory-qty-math";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  DIALOG_FOCUS_SCROLL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import {
  MOBILE_ERP_LINE_COL_CLASS,
  erpFixedLineTableClass,
} from "@/lib/mobile-layout";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import { cn } from "@/lib/utils";

export const CREATE_STOCK_ADJUSTMENT_FORM_ID = "create-stock-adjustment-form";

export type CreateStockAdjustmentFormProps = {
  className?: string;
  formId?: string;
  embeddedInDialog?: boolean;
  /** When true, autosave form state to session storage (create route). */
  persistDraftSession?: boolean;
  showFormTitle?: boolean;
  /** When false, Back/Save render in AppHeader via `form` + `formId`. */
  showInlineActions?: boolean;
  catalogsEnabled?: boolean;
  inventoryItems: InventoryItem[];
  inventoryLoading?: boolean;
  onCancel: () => void;
  isSubmitting?: boolean;
  onSubmitBatch: (input: {
    values: StockAdjustmentBatchFormValues;
    entries: { index: number; request: StockAdjustmentCreateRequest }[];
  }) => Promise<StockAdjustmentBatchResult[]>;
  onBatchComplete?: (results: StockAdjustmentBatchResult[]) => void;
  onSaveDisabledChange?: (disabled: boolean) => void;
};

const STOCK_WRITE_DRAFT_DEBOUNCE_MS = 400;

const STOCK_ADJUSTMENT_ITEMS_TABLE_CLASS = cn(
  ERP_DATA_TABLE_CLASS,
  erpFixedLineTableClass(56)
);

const lineCol = (c: string) => cn(c, MOBILE_ERP_LINE_COL_CLASS);

/** Shared column widths so headers and cells stay aligned. */
const adjustmentLineCol = {
  serial: lineCol("w-12 min-w-12"),
  item: lineCol("w-[24%] min-w-44"),
  status: lineCol("w-[8%] min-w-[5.5rem] whitespace-nowrap"),
  location: lineCol("w-[11%] min-w-32"),
  before: lineCol("w-[9%] min-w-[5.75rem]"),
  after: lineCol("w-[7%] min-w-[4.75rem]"),
  adjustment: lineCol("w-[8%] min-w-[5rem]"),
  destination: lineCol("w-[12%] min-w-32"),
  remarks: lineCol("w-auto min-w-36"),
  actions: lineCol("w-14"),
} as const;

const adjustmentLineHeadClass =
  "h-auto min-h-10 whitespace-normal py-2 align-bottom text-xs leading-snug";

/** Keeps inputs, selects, and read-only qty cells on one baseline per row. */
const adjustmentLineBodyCellClass = "align-middle py-2";
const adjustmentLineControlClass =
  "flex min-h-8 w-full min-w-0 items-center justify-center";
const adjustmentLineNumericControlClass =
  "flex min-h-8 w-full min-w-0 items-center justify-center tabular-nums";

function RequiredColumnMarker() {
  return <span className="text-destructive"> *</span>;
}

function AdjustmentQtyColumnHead({
  lead,
  className,
  required = false,
}: {
  lead: string;
  className?: string;
  required?: boolean;
}) {
  return (
    <TableHead className={cn(adjustmentLineHeadClass, className)}>
      <span className="flex flex-col items-end leading-tight">
        <span>
          {lead}
          {required ? <RequiredColumnMarker /> : null}
        </span>
        <span>adjustment</span>
      </span>
    </TableHead>
  );
}

function AdjustmentLineCells({
  index,
  control,
  register,
  errors,
  itemComboboxGroups,
  facilityOptions,
  onHandLookup,
  itemStatusLookup,
  apiError,
  defaultFacilityId,
  setValue,
  facilitiesLoading,
  canCreateFacility,
  onCreateFacilityForLine,
  canCreateItem,
  onCreateItemForLine,
}: {
  index: number;
  control: ReturnType<typeof useForm<StockAdjustmentBatchFormValues>>["control"];
  register: ReturnType<typeof useForm<StockAdjustmentBatchFormValues>>["register"];
  errors: ReturnType<
    typeof useForm<StockAdjustmentBatchFormValues>
  >["formState"]["errors"];
  itemComboboxGroups: ItemComboboxGroup[];
  facilityOptions: { value: string; label: string }[];
  onHandLookup: InventoryOnHandLookup;
  itemStatusLookup: ItemCatalogStatusLookup;
  apiError?: string;
  defaultFacilityId: string;
  setValue: UseFormSetValue<StockAdjustmentBatchFormValues>;
  facilitiesLoading: boolean;
  canCreateFacility: boolean;
  onCreateFacilityForLine: (lineIndex: number) => void;
  canCreateItem: boolean;
  onCreateItemForLine: (lineIndex: number) => void;
}) {
  const itemId = useWatch({ control, name: `lines.${index}.itemId` }) ?? "";
  const itemStatusLabel = formatItemStatus(
    resolveItemCatalogStatus(itemStatusLookup, itemId)
  );
  const facilityIdRaw =
    useWatch({ control, name: `lines.${index}.facilityId` }) ?? "";
  const afterQty =
    useWatch({ control, name: `lines.${index}.actualQty` }) ?? "";

  const effectiveFacilityId =
    facilityIdRaw.trim() !== "" ? facilityIdRaw : defaultFacilityId;

  const beforeQty =
    itemId.trim() !== "" && effectiveFacilityId.trim() !== ""
      ? (resolveOnHandQty(onHandLookup, itemId, effectiveFacilityId) ?? "0")
      : null;

  const deferredQtyDisplay = React.useMemo(() => {
    if (beforeQty == null || String(afterQty).trim() === "") return "—";
    return formatInventoryDeferredQtyForDisplay(
      String(afterQty),
      String(beforeQty)
    );
  }, [afterQty, beforeQty]);

  const lineQtyDelta =
    beforeQty != null && String(afterQty).trim() !== ""
      ? inventoryQtyDelta(String(afterQty).trim(), beforeQty)
      : null;

  const reducesStock =
    lineQtyDelta !== null &&
    !isZeroInventoryQty(lineQtyDelta) &&
    lineQtyDelta.startsWith("-");
  const tagContext: AdjustmentTagSelectContext =
    reducesStock ? "reduction" : "general";

  const selectedTag =
    useWatch({ control, name: `lines.${index}.destination` }) ?? null;

  React.useEffect(() => {
    if (!adjustmentTagAllowedForContext(selectedTag, tagContext)) {
      setValue(`lines.${index}.destination`, null, { shouldValidate: true });
    }
  }, [index, selectedTag, setValue, tagContext]);

  const adjustmentToneClass = React.useMemo(() => {
    if (lineQtyDelta === null || isZeroInventoryQty(lineQtyDelta)) {
      return "text-muted-foreground";
    }
    if (lineQtyDelta.startsWith("-")) {
      return "text-destructive font-medium";
    }
    return "font-medium text-status-success";
  }, [lineQtyDelta]);

  const lineErrors = errors.lines?.[index];
  const actualQtyField = register(`lines.${index}.actualQty`);

  return (
    <>
      <TableCell
        className={cn(
          adjustmentLineBodyCellClass,
          "whitespace-normal",
          adjustmentLineCol.item
        )}
      >
        <div className={adjustmentLineControlClass}>
          <Controller
            control={control}
            name={`lines.${index}.itemId`}
            render={({ field }) => (
              <ItemCombobox
                value={field.value}
                onValueChange={field.onChange}
                groups={itemComboboxGroups}
                placeholder="Search items…"
                className="h-8 w-full min-w-0"
                onCreateOptional={
                  canCreateItem ? () => onCreateItemForLine(index) : undefined
                }
                createLabel="+ New Item"
              />
            )}
          />
        </div>
        {lineErrors?.itemId?.message ? (
          <p className="text-destructive mt-1 text-xs">
            {lineErrors.itemId.message}
          </p>
        ) : null}
      </TableCell>
      <TableCell
        className={cn(
          adjustmentLineBodyCellClass,
          "text-muted-foreground",
          adjustmentLineCol.status
        )}
      >
        <div className={adjustmentLineControlClass}>{itemStatusLabel}</div>
      </TableCell>
      <TableCell
        className={cn(
          adjustmentLineBodyCellClass,
          "whitespace-normal",
          adjustmentLineCol.location
        )}
      >
        <div className={adjustmentLineControlClass}>
          <Controller
            control={control}
            name={`lines.${index}.facilityId`}
            render={({ field }) => {
              const selectedFacilityId =
                field.value.trim() !== ""
                  ? field.value
                  : defaultFacilityId;
              return (
                <FacilitySearchableSelect
                  value={selectedFacilityId}
                  onValueChange={field.onChange}
                  options={facilityOptions}
                  loading={facilitiesLoading}
                  placeholder="Location"
                  canCreate={canCreateFacility}
                  onCreateNew={() => onCreateFacilityForLine(index)}
                  aria-invalid={Boolean(lineErrors?.facilityId)}
                />
              );
            }}
          />
        </div>
        {lineErrors?.facilityId?.message ? (
          <p className="text-destructive mt-1 text-xs">
            {lineErrors.facilityId.message}
          </p>
        ) : null}
      </TableCell>
      <TableCell
        className={cn(
          adjustmentLineBodyCellClass,
          "text-muted-foreground",
          adjustmentLineCol.before
        )}
      >
        <div className={adjustmentLineNumericControlClass}>
          {beforeQty != null
            ? formatInventoryQtyForDisplay(beforeQty)
            : "—"}
        </div>
      </TableCell>
      <TableCell
        className={cn(adjustmentLineBodyCellClass, adjustmentLineCol.after)}
      >
        <div className={adjustmentLineNumericControlClass}>
          <Input
            inputMode="decimal"
            autoComplete="off"
            placeholder="Qty"
            className="h-8 w-full min-w-0 px-2 text-center tabular-nums"
            aria-invalid={Boolean(lineErrors?.actualQty)}
            name={actualQtyField.name}
            ref={actualQtyField.ref}
            onBlur={actualQtyField.onBlur}
            onChange={(event) => {
              event.target.value = sanitizePositiveInventoryQtyInput(
                event.target.value
              );
              void actualQtyField.onChange(event);
            }}
          />
        </div>
        {lineErrors?.actualQty?.message ? (
          <p className="text-destructive mt-1 text-xs">
            {lineErrors.actualQty.message}
          </p>
        ) : null}
      </TableCell>
      <TableCell
        className={cn(
          adjustmentLineBodyCellClass,
          adjustmentLineCol.adjustment,
          adjustmentToneClass
        )}
        aria-live="polite"
        aria-atomic="true"
      >
        <div className={adjustmentLineNumericControlClass}>
          {deferredQtyDisplay}
        </div>
      </TableCell>
      <TableCell
        className={cn(
          adjustmentLineBodyCellClass,
          "whitespace-normal",
          adjustmentLineCol.destination
        )}
      >
        <div className={adjustmentLineControlClass}>
          <Controller
            control={control}
            name={`lines.${index}.destination`}
            render={({ field }) => (
              <AdjustmentTagSelect
                value={field.value ?? null}
                onValueChange={field.onChange}
                tagContext={tagContext}
                aria-invalid={Boolean(lineErrors?.destination)}
                allowDeselect={false}
              />
            )}
          />
        </div>
        {lineErrors?.destination?.message ? (
          <p className="text-destructive mt-1 text-xs">
            {lineErrors.destination.message}
          </p>
        ) : null}
      </TableCell>
      <TableCell
        className={cn(
          adjustmentLineBodyCellClass,
          "whitespace-normal",
          adjustmentLineCol.remarks
        )}
      >
        <div className={adjustmentLineControlClass}>
          <Input
            placeholder="Remarks…"
            maxLength={200}
            className="h-8 w-full min-w-0"
            aria-invalid={Boolean(lineErrors?.remarks)}
            {...register(`lines.${index}.remarks`)}
          />
        </div>
        {lineErrors?.remarks?.message ? (
          <p className="text-destructive mt-1 text-xs">
            {lineErrors.remarks.message}
          </p>
        ) : null}
        {apiError ? (
          <p className="text-destructive mt-1 text-xs leading-snug">
            {apiError}
          </p>
        ) : null}
      </TableCell>
    </>
  );
}

export function CreateStockAdjustmentForm({
  className,
  formId = CREATE_STOCK_ADJUSTMENT_FORM_ID,
  embeddedInDialog = false,
  persistDraftSession,
  showFormTitle = !embeddedInDialog,
  showInlineActions = !embeddedInDialog,
  catalogsEnabled = true,
  inventoryItems,
  inventoryLoading = false,
  onCancel,
  isSubmitting = false,
  onSubmitBatch,
  onBatchComplete,
  onSaveDisabledChange,
}: CreateStockAdjustmentFormProps) {
  const draftSession = persistDraftSession ?? embeddedInDialog;
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canCreateFacility = hasPermission("facilities.manage");
  const canCreateItem = catalogsEnabled;
  const [facilityCreateLineIndex, setFacilityCreateLineIndex] = React.useState<
    number | null
  >(null);
  const [itemCreateLineIndex, setItemCreateLineIndex] = React.useState<
    number | null
  >(null);
  const [apiErrorsByIndex, setApiErrorsByIndex] = React.useState<
    Record<number, string>
  >({});

  const facilitiesQuery = useQuery({
    queryKey: createQueryKey("facilities", "all"),
    queryFn: listAllFacilities,
    enabled: catalogsEnabled,
  });

  const itemsCatalog = useStockWriteItemsCatalog(catalogsEnabled);

  const adjustmentTagsQuery = useAdjustmentTagOptions({
    enabled: catalogsEnabled,
  });
  const defaultFacilityId = facilitiesQuery.data?.[0]?.id ?? "";

  const form = useForm<StockAdjustmentBatchFormValues>({
    resolver: zodResolver(stockAdjustmentBatchFormSchema),
    defaultValues: stockAdjustmentBatchFormDefaults(defaultFacilityId),
    mode: "onSubmit",
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "lines",
  });

  React.useEffect(() => {
    if (draftSession) {
      const draft = readStockAdjustmentDraft();
      if (draft) {
        reset(draft);
        return;
      }
    }
    if (!defaultFacilityId) return;
    reset(stockAdjustmentBatchFormDefaults(defaultFacilityId));
  }, [defaultFacilityId, draftSession, reset]);

  const watchedForm = useWatch({ control });
  React.useEffect(() => {
    if (!draftSession || isSubmitting) return;
    const handle = window.setTimeout(() => {
      writeStockAdjustmentDraft(getValues());
    }, STOCK_WRITE_DRAFT_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [draftSession, getValues, isSubmitting, watchedForm]);

  const onHandLookup = React.useMemo(
    () => buildInventoryOnHandLookup(inventoryItems),
    [inventoryItems]
  );

  const itemStatusLookup = React.useMemo(
    () =>
      buildItemCatalogStatusLookup({
        catalogItems: itemsCatalog.items,
        inventoryItems,
      }),
    [inventoryItems, itemsCatalog.items]
  );

  const facilityOptions = React.useMemo(
    () =>
      (facilitiesQuery.data ?? [])
        .filter(
          (facility) =>
            parseMasterActiveDisabledStatus(facility.status) !== "disabled"
        )
        .map((facility) => ({
          value: facility.id,
          label: facility.name,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [facilitiesQuery.data]
  );

  const itemComboboxGroups = React.useMemo(
    () => stockAdjustmentItemComboboxGroups(itemsCatalog.items),
    [itemsCatalog.items]
  );

  const catalogsLoading =
    facilitiesQuery.isLoading ||
    itemsCatalog.isLoading ||
    adjustmentTagsQuery.isLoading ||
    inventoryLoading;

  const handleCancel = React.useCallback(() => {
    if (draftSession) {
      clearStockAdjustmentDraft();
    }
    onCancel();
  }, [draftSession, onCancel]);

  const watchedLines = useWatch({ control, name: "lines" }) ?? [];
  const hasInvalidAfterQty = React.useMemo(
    () => stockAdjustmentBatchHasInvalidAfterQty(watchedLines),
    [watchedLines]
  );

  const saveDisabled =
    isSubmitting || catalogsLoading || hasInvalidAfterQty;

  React.useEffect(() => {
    onSaveDisabledChange?.(saveDisabled);
  }, [onSaveDisabledChange, saveDisabled]);

  const onSubmit = handleSubmit(
    async (values) => {
      setApiErrorsByIndex({});
      const active = activeStockAdjustmentLines(values);
      const entries: {
        index: number;
        request: StockAdjustmentCreateRequest;
      }[] = [];
      const buildErrors: Record<number, string> = {};

      for (let index = 0; index < values.lines.length; index += 1) {
        const line = values.lines[index];
        if (line.itemId.trim() === "") continue;

        const systemQty =
          resolveOnHandQty(onHandLookup, line.itemId, line.facilityId) ??
          "0";

        const built = stockAdjustmentLineToCreateRequest(line, systemQty);
        if (!built.ok) {
          buildErrors[index] = built.message;
          continue;
        }
        entries.push({ index, request: built.request });
      }

      if (Object.keys(buildErrors).length > 0) {
        setApiErrorsByIndex(buildErrors);
        return;
      }

      if (entries.length === 0) return;

      const results = await onSubmitBatch({ values, entries });
      onBatchComplete?.(results);

      const failedByOriginalIndex = new Map<number, string>();
      for (const row of results) {
        if (row.kind === "error") {
          failedByOriginalIndex.set(row.index, row.message);
        }
      }

      const successCount = results.filter((row) => row.kind === "success").length;
      const failureCount = failedByOriginalIndex.size;

      if (successCount > 0 && failureCount === 0) {
        clearStockAdjustmentDraft();
      }

      if (successCount > 0 && failureCount > 0) {
        const currentLines = getValues("lines");
        const remainingLines = currentLines.filter((_, index) =>
          failedByOriginalIndex.has(index)
        );
        reset({
          lines:
            remainingLines.length > 0
              ? remainingLines
              : [createEmptyStockAdjustmentLine(defaultFacilityId)],
        });
        const remappedErrors: Record<number, string> = {};
        let newIndex = 0;
        for (let oldIndex = 0; oldIndex < currentLines.length; oldIndex += 1) {
          const message = failedByOriginalIndex.get(oldIndex);
          if (!message) continue;
          remappedErrors[newIndex] = message;
          newIndex += 1;
        }
        setApiErrorsByIndex(remappedErrors);
        return;
      }

      const nextApiErrors: Record<number, string> = {};
      for (const [index, message] of failedByOriginalIndex) {
        nextApiErrors[index] = message;
      }
      setApiErrorsByIndex(nextApiErrors);
    },
    (formErrors) => focusFirstError(formErrors)
  );

  const saveAdjustmentsButton = (
    <Button
      type="submit"
      variant="saveSubmit"
      size={showInlineActions ? "default" : "sm"}
      disabled={saveDisabled}
      title={
        hasInvalidAfterQty
          ? STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE
          : undefined
      }
    >
      {isSubmitting ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Saving…
        </>
      ) : (
        "Save adjustments"
      )}
    </Button>
  );

  const formFields = (
    <>
        <section className="flex flex-col gap-3">
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Adjustment items
          </p>
          {hasInvalidAfterQty ? (
            <p
              role="alert"
              className="text-destructive border-destructive/30 bg-destructive/5 rounded-lg border px-3 py-2 text-sm"
            >
              {STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE}
            </p>
          ) : null}
          <div
            className={cn(
              GLASS_TABLE_SHELL_CLASS,
              "overflow-x-auto max-md:max-w-[100vw] max-md:-mx-1 max-md:px-1"
            )}
          >
            <Table className={STOCK_ADJUSTMENT_ITEMS_TABLE_CLASS}>
              <TableHeader>
                <TableRow>
                  <TableSerialHead
                    className={cn(adjustmentLineHeadClass, adjustmentLineCol.serial)}
                  />
                  <TableHead
                    className={cn(adjustmentLineHeadClass, adjustmentLineCol.item)}
                  >
                    Item code / name
                    <RequiredColumnMarker />
                  </TableHead>
                  <TableHead
                    className={cn(adjustmentLineHeadClass, adjustmentLineCol.status)}
                  >
                    Item status
                  </TableHead>
                  <TableHead
                    className={cn(
                      adjustmentLineHeadClass,
                      adjustmentLineCol.location
                    )}
                  >
                    Location
                    <RequiredColumnMarker />
                  </TableHead>
                  <AdjustmentQtyColumnHead
                    lead="Before"
                    className={adjustmentLineCol.before}
                  />
                  <AdjustmentQtyColumnHead
                    lead="After"
                    className={adjustmentLineCol.after}
                    required
                  />
                  <TableHead
                    className={cn(
                      adjustmentLineHeadClass,
                      adjustmentLineCol.adjustment
                    )}
                  >
                    Delta
                  </TableHead>
                  <TableHead
                    className={cn(
                      adjustmentLineHeadClass,
                      adjustmentLineCol.destination
                    )}
                  >
                    Adjustment tag
                    <RequiredColumnMarker />
                  </TableHead>
                  <TableHead
                    className={cn(
                      adjustmentLineHeadClass,
                      adjustmentLineCol.remarks
                    )}
                  >
                    Remarks
                    <RequiredColumnMarker />
                  </TableHead>
                  <TableHead
                    className={cn(adjustmentLineHeadClass, adjustmentLineCol.actions)}
                    aria-label="Row actions"
                  />
                </TableRow>
              </TableHeader>
              <TableBody>
                {fields.map((field, index) => (
                  <TableRow key={field.id}>
                    <TableSerialCell serial={index + 1} />
                    <AdjustmentLineCells
                      index={index}
                      control={control}
                      register={register}
                      errors={errors}
                      itemComboboxGroups={itemComboboxGroups}
                      facilityOptions={facilityOptions}
                      onHandLookup={onHandLookup}
                      itemStatusLookup={itemStatusLookup}
                      apiError={apiErrorsByIndex[index]}
                      defaultFacilityId={defaultFacilityId}
                      setValue={setValue}
                      facilitiesLoading={facilitiesQuery.isLoading}
                      canCreateFacility={canCreateFacility}
                      onCreateFacilityForLine={setFacilityCreateLineIndex}
                      canCreateItem={canCreateItem}
                      onCreateItemForLine={setItemCreateLineIndex}
                    />
                    <TableCell
                      className={cn(
                        adjustmentLineBodyCellClass,
                        adjustmentLineCol.actions
                      )}
                    >
                      <div
                        className={cn(
                          adjustmentLineControlClass,
                          "justify-end gap-0.5"
                        )}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Remove line"
                          disabled={fields.length <= 1 || isSubmitting}
                          onClick={() => remove(index)}
                        >
                          <X className="size-4" />
                        </Button>
                        {index === fields.length - 1 ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Add line"
                            disabled={isSubmitting}
                            onClick={() =>
                              append(
                                createEmptyStockAdjustmentLine(
                                  defaultFacilityId
                                )
                              )
                            }
                          >
                            <Plus className="size-4" />
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {errors.lines?.message ? (
            <p className="text-destructive text-sm">{errors.lines.message}</p>
          ) : null}
        </section>
    </>
  );

  const invalidateItemsCatalog = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("items", "list"),
    });
    await Promise.all([
      itemsCatalog.activeQuery.refetch(),
      itemsCatalog.disabledQuery.refetch(),
    ]);
  }, [
    itemsCatalog.activeQuery,
    itemsCatalog.disabledQuery,
    queryClient,
  ]);

  const itemCreateDialog = canCreateItem ? (
    <ItemDialog
      open={itemCreateLineIndex !== null}
      onOpenChange={(open) => {
        if (!open) setItemCreateLineIndex(null);
      }}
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
          await invalidateItemsCatalog();
          if (itemCreateLineIndex !== null) {
            setValue(`lines.${itemCreateLineIndex}.itemId`, created.id, {
              shouldDirty: true,
            });
          }
          setItemCreateLineIndex(null);
          toast.success("Item created");
        } catch (error) {
          toast.error("Could not create item", {
            description: userFacingApiMessage(error),
          });
          throw error;
        }
      }}
    />
  ) : null;

  const facilityCreateDialog = canCreateFacility ? (
    <FacilityDialog
      open={facilityCreateLineIndex !== null}
      onOpenChange={(open) => {
        if (!open) setFacilityCreateLineIndex(null);
      }}
      mode="create"
      defaultValues={FACILITY_FORM_DEFAULTS}
      onSubmitForm={async (values) => {
        try {
          const created = await createFacility(toFacilityCreateRequest(values));
          await queryClient.invalidateQueries({
            queryKey: createQueryKey("facilities", "all"),
          });
          await facilitiesQuery.refetch();
          if (facilityCreateLineIndex !== null) {
            setValue(`lines.${facilityCreateLineIndex}.facilityId`, created.id, {
              shouldDirty: true,
            });
          }
          setFacilityCreateLineIndex(null);
          toast.success("Facility created");
        } catch (error) {
          toast.error("Could not create facility", {
            description: userFacingApiMessage(error),
          });
          throw error;
        }
      }}
    />
  ) : null;

  if (embeddedInDialog) {
    return (
      <>
        <form
          className={cn("flex min-h-0 flex-col", className)}
          onSubmit={onSubmit}
          noValidate
        >
          <div
            className={cn(
              "scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6",
              DIALOG_FOCUS_SCROLL_CLASS
            )}
          >
            <div className="flex flex-col gap-6">{formFields}</div>
          </div>
          <DialogFooter
            className={cn(
              GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
              "mt-0 gap-2 mx-0 mb-0 shrink-0 px-4 sm:px-6"
            )}
          >
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={handleCancel}
                />
              }
            >
              Back
            </DialogClose>
            {saveAdjustmentsButton}
          </DialogFooter>
        </form>
        {itemCreateDialog}
        {facilityCreateDialog}
      </>
    );
  }

  return (
    <>
      <div className={cn("flex flex-col gap-6", className)}>
        {showFormTitle ? (
          <h2 className="text-xl font-semibold tracking-tight">New Adjustment</h2>
        ) : null}
        <form
          id={formId}
          className="flex flex-col gap-6"
          onSubmit={onSubmit}
          noValidate
        >
          {formFields}
          {showInlineActions ? (
            <div className="border-border/60 flex flex-wrap items-center justify-end gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handleCancel}
              >
                Back
              </Button>
              {saveAdjustmentsButton}
            </div>
          ) : null}
        </form>
      </div>
      {itemCreateDialog}
      {facilityCreateDialog}
    </>
  );
}