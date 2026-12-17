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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { createFacility } from "@/features/facility/api/create-facility";
import { listAllFacilities } from "@/features/facility/api/list-all-facilities";
import { FacilityDialog } from "@/features/facility/components/facility-dialog";
import { FacilitySearchableSelect } from "@/features/facility/components/facility-searchable-select";
import { FACILITY_FORM_DEFAULTS } from "@/features/facility/model/facility-form.schema";
import { toFacilityCreateRequest } from "@/features/facility/model/facility-form-mappers";
import { createItem } from "@/features/item/api/create-item";
import { ItemDialog } from "@/features/item/components/item-dialog";
import { useStockWriteItemsCatalog } from "@/features/item/hooks/use-stock-write-items-catalog";
import { ITEM_FORM_DEFAULTS } from "@/features/item/model/item-form.schema";
import { toItemCreateRequest } from "@/features/item/model/item-form-mappers";
import { formatItemStatus } from "@/features/item/model/format-item-status";
import type { StockTransferBatchResult } from "@/features/stock-transfer/api/create-stock-transfers-batch";
import type { StockTransferCreateRequest } from "@/features/stock-transfer/model/stock-transfer.types";
import {
  buildInventoryOnHandLookup,
  resolveOnHandQty,
  type InventoryOnHandLookup,
} from "@/features/stock-adjustment/lib/inventory-on-hand-lookup";
import { stockAdjustmentItemComboboxGroups } from "@/features/stock-adjustment/lib/stock-adjustment-item-combobox";
import {
  clearStockTransferDraft,
  readStockTransferDraft,
  writeStockTransferDraft,
} from "@/features/stock-transfer/lib/stock-transfer-draft-session";
import {
  activeStockTransferLines,
  createEmptyStockTransferLine,
  effectiveStockTransferSourceFacilityId,
  STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE,
  STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE,
  stockTransferActiveLineHasZeroQty,
  stockTransferBatchExceedsSourceOnHand,
  stockTransferBatchFormDefaults,
  stockTransferBatchFormSchema,
  stockTransferBatchHasZeroQty,
  stockTransferLineExceedsSourceOnHand,
  stockTransferLineToCreateRequest,
  type StockTransferBatchFormValues,
} from "@/features/stock-transfer/model/stock-transfer-batch.schema";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import { focusFirstError } from "@/lib/forms/focus";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  buildItemCatalogStatusLookup,
  resolveItemCatalogStatus,
  type ItemCatalogStatusLookup,
} from "@/lib/inventory/item-catalog-status-lookup";
import { sanitizePositiveInventoryQtyInput } from "@/lib/inventory/inventory-qty-math";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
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
import { cn } from "@/lib/utils";

export type CreateStockTransferFormProps = {
  className?: string;
  formId?: string;
  embeddedInDialog?: boolean;
  persistDraftSession?: boolean;
  showFormTitle?: boolean;
  showInlineActions?: boolean;
  catalogsEnabled?: boolean;
  inventoryItems: InventoryItem[];
  inventoryLoading?: boolean;
  onCancel: () => void;
  isSubmitting?: boolean;
  onSubmitBatch: (input: {
    values: StockTransferBatchFormValues;
    entries: { index: number; request: StockTransferCreateRequest }[];
  }) => Promise<StockTransferBatchResult[]>;
  onBatchComplete?: (results: StockTransferBatchResult[]) => void;
  onSaveDisabledChange?: (disabled: boolean) => void;
};

const STOCK_WRITE_DRAFT_DEBOUNCE_MS = 400;

export const CREATE_STOCK_TRANSFER_FORM_ID = "create-stock-transfer-form";

const TABLE_CLASS = cn(ERP_DATA_TABLE_CLASS, erpFixedLineTableClass(48));

const lineCol = (c: string) => cn(c, MOBILE_ERP_LINE_COL_CLASS);

const col = {
  serial: lineCol("w-12 min-w-12"),
  item: lineCol("w-[26%] min-w-44"),
  status: lineCol("w-[8%] min-w-[5.5rem] whitespace-nowrap"),
  from: lineCol("w-[13%] min-w-32"),
  to: lineCol("w-[14%] min-w-32"),
  onHand: lineCol("w-[9%] min-w-[5rem]"),
  qty: lineCol("w-[9%] min-w-[4.75rem]"),
  remarks: lineCol("w-auto min-w-36"),
  actions: lineCol("w-14"),
} as const;

const headClass =
  "h-auto min-h-10 whitespace-normal py-2 align-bottom text-xs leading-snug";
const bodyCell = "align-middle py-2";
const controlWrap =
  "flex min-h-8 w-full min-w-0 items-center justify-center";
const numericWrap =
  "flex min-h-8 w-full min-w-0 items-center justify-center tabular-nums";

function RequiredMark() {
  return <span className="text-destructive"> *</span>;
}

type StockTransferFacilityField = "sourceFacilityId" | "destinationFacilityId";

function otherFacilityOptionId(
  options: { value: string }[],
  excludeId: string
): string {
  return options.find((option) => option.value !== excludeId)?.value ?? "";
}

function FacilitySelectCell({
  value,
  onChange,
  options,
  placeholder,
  loading,
  invalid,
  canCreateFacility,
  onCreateNew,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  loading?: boolean;
  invalid?: boolean;
  canCreateFacility: boolean;
  onCreateNew?: () => void;
}) {
  return (
    <FacilitySearchableSelect
      value={value}
      onValueChange={onChange}
      options={options}
      loading={loading}
      placeholder={placeholder}
      canCreate={canCreateFacility}
      onCreateNew={onCreateNew}
      aria-invalid={invalid}
    />
  );
}

function TransferLineCells({
  index,
  control,
  register,
  setValue,
  trigger,
  errors,
  itemComboboxGroups,
  facilityOptions,
  onHandLookup,
  itemStatusLookup,
  apiError,
  defaultSourceFacilityId,
  defaultDestinationFacilityId,
  facilitiesLoading,
  canCreateFacility,
  onCreateFacilityForLine,
  canCreateItem,
  onCreateItemForLine,
}: {
  index: number;
  control: ReturnType<typeof useForm<StockTransferBatchFormValues>>["control"];
  register: ReturnType<typeof useForm<StockTransferBatchFormValues>>["register"];
  setValue: ReturnType<typeof useForm<StockTransferBatchFormValues>>["setValue"];
  trigger: ReturnType<typeof useForm<StockTransferBatchFormValues>>["trigger"];
  errors: ReturnType<
    typeof useForm<StockTransferBatchFormValues>
  >["formState"]["errors"];
  itemComboboxGroups: ItemComboboxGroup[];
  facilityOptions: { value: string; label: string }[];
  onHandLookup: InventoryOnHandLookup;
  itemStatusLookup: ItemCatalogStatusLookup;
  apiError?: string;
  defaultSourceFacilityId: string;
  defaultDestinationFacilityId: string;
  facilitiesLoading: boolean;
  canCreateFacility: boolean;
  onCreateFacilityForLine: (
    lineIndex: number,
    field: StockTransferFacilityField
  ) => void;
  canCreateItem: boolean;
  onCreateItemForLine: (lineIndex: number) => void;
}) {
  const itemId = useWatch({ control, name: `lines.${index}.itemId` }) ?? "";
  const itemStatusLabel = formatItemStatus(
    resolveItemCatalogStatus(itemStatusLookup, itemId)
  );
  const sourceRaw =
    useWatch({ control, name: `lines.${index}.sourceFacilityId` }) ?? "";
  const destRaw =
    useWatch({ control, name: `lines.${index}.destinationFacilityId` }) ?? "";
  const sourceSelectValue = sourceRaw.trim();
  const destSelectValue = destRaw.trim();
  const sourceId =
    sourceSelectValue !== "" ? sourceSelectValue : defaultSourceFacilityId;

  const qty = useWatch({ control, name: `lines.${index}.qty` }) ?? "";

  const onHand =
    itemId.trim() !== "" && sourceId.trim() !== ""
      ? (resolveOnHandQty(onHandLookup, itemId, sourceId) ?? "0")
      : null;

  const exceedsSourceOnHand =
    onHand != null &&
    stockTransferLineExceedsSourceOnHand(
      {
        itemId,
        sourceFacilityId: sourceRaw,
        destinationFacilityId: "",
        qty,
        remarks: "",
        idempotencyKey: "",
      },
      onHand
    );

  const lineErrors = errors.lines?.[index];
  const qtyField = register(`lines.${index}.qty`);
  const qtyIsZero = stockTransferActiveLineHasZeroQty({
    itemId,
    sourceFacilityId: sourceRaw,
    destinationFacilityId: destRaw,
    qty,
    remarks: "",
    idempotencyKey: "",
  });
  const qtyInvalid =
    Boolean(lineErrors?.qty) || exceedsSourceOnHand || qtyIsZero;

  return (
    <>
      <TableCell className={cn(bodyCell, "whitespace-normal", col.item)}>
        <div className={controlWrap}>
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
        className={cn(bodyCell, "text-muted-foreground", col.status)}
      >
        <div className={controlWrap}>{itemStatusLabel}</div>
      </TableCell>
      <TableCell className={cn(bodyCell, col.from)}>
        <div className={controlWrap}>
          <Controller
            control={control}
            name={`lines.${index}.sourceFacilityId`}
            render={({ field }) => (
              <FacilitySelectCell
                value={field.value}
                onChange={(next) => {
                  field.onChange(next);
                  const destEffective =
                    destSelectValue !== ""
                      ? destSelectValue
                      : defaultDestinationFacilityId;
                  if (
                    next.trim() !== "" &&
                    next === destEffective &&
                    destEffective.trim() !== ""
                  ) {
                    setValue(
                      `lines.${index}.destinationFacilityId`,
                      otherFacilityOptionId(facilityOptions, next),
                      { shouldValidate: true }
                    );
                  }
                  void trigger([
                    `lines.${index}.sourceFacilityId`,
                    `lines.${index}.destinationFacilityId`,
                  ]);
                }}
                options={facilityOptions}
                placeholder="From"
                loading={facilitiesLoading}
                invalid={Boolean(lineErrors?.sourceFacilityId)}
                canCreateFacility={canCreateFacility}
                onCreateNew={() =>
                  onCreateFacilityForLine(index, "sourceFacilityId")
                }
              />
            )}
          />
        </div>
        {lineErrors?.sourceFacilityId?.message ? (
          <p className="text-destructive mt-1 text-xs">
            {lineErrors.sourceFacilityId.message}
          </p>
        ) : null}
      </TableCell>
      <TableCell className={cn(bodyCell, col.to)}>
        <div className={controlWrap}>
          <Controller
            control={control}
            name={`lines.${index}.destinationFacilityId`}
            render={({ field }) => (
              <FacilitySelectCell
                value={field.value}
                onChange={(next) => {
                  field.onChange(next);
                  const sourceEffective =
                    sourceSelectValue !== ""
                      ? sourceSelectValue
                      : defaultSourceFacilityId;
                  if (
                    next.trim() !== "" &&
                    next === sourceEffective &&
                    sourceEffective.trim() !== ""
                  ) {
                    setValue(
                      `lines.${index}.sourceFacilityId`,
                      otherFacilityOptionId(facilityOptions, next),
                      { shouldValidate: true }
                    );
                  }
                  void trigger([
                    `lines.${index}.sourceFacilityId`,
                    `lines.${index}.destinationFacilityId`,
                  ]);
                }}
                options={facilityOptions}
                placeholder="To"
                loading={facilitiesLoading}
                invalid={Boolean(lineErrors?.destinationFacilityId)}
                canCreateFacility={canCreateFacility}
                onCreateNew={() =>
                  onCreateFacilityForLine(index, "destinationFacilityId")
                }
              />
            )}
          />
        </div>
        {lineErrors?.destinationFacilityId?.message ? (
          <p className="text-destructive mt-1 text-xs">
            {lineErrors.destinationFacilityId.message}
          </p>
        ) : null}
      </TableCell>
      <TableCell className={cn(bodyCell, "text-muted-foreground", col.onHand)}>
        <div className={numericWrap}>
          {onHand != null ? formatInventoryQtyForDisplay(onHand) : "—"}
        </div>
      </TableCell>
      <TableCell className={cn(bodyCell, col.qty)}>
        <div className={numericWrap}>
          <Input
            inputMode="decimal"
            autoComplete="off"
            placeholder="Qty"
            className="h-8 w-full min-w-0 px-2 text-center tabular-nums"
            aria-invalid={qtyInvalid}
            name={qtyField.name}
            ref={qtyField.ref}
            onBlur={qtyField.onBlur}
            onChange={(event) => {
              event.target.value = sanitizePositiveInventoryQtyInput(
                event.target.value
              );
              void qtyField.onChange(event);
            }}
          />
        </div>
        {lineErrors?.qty?.message &&
        lineErrors.qty.message !== STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE ? (
          <p className="text-destructive mt-1 text-xs">{lineErrors.qty.message}</p>
        ) : null}
      </TableCell>
      <TableCell className={cn(bodyCell, "whitespace-normal", col.remarks)}>
        <div className={controlWrap}>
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
        {apiError &&
        apiError !== STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE &&
        apiError !== STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE ? (
          <p className="text-destructive mt-1 text-xs leading-snug">{apiError}</p>
        ) : null}
      </TableCell>
    </>
  );
}

export function CreateStockTransferForm({
  className,
  formId = CREATE_STOCK_TRANSFER_FORM_ID,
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
}: CreateStockTransferFormProps) {
  const draftSession = persistDraftSession ?? embeddedInDialog;
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canCreateFacility = hasPermission("facilities.manage");
  const canCreateItem = catalogsEnabled;
  const [facilityCreateTarget, setFacilityCreateTarget] = React.useState<{
    lineIndex: number;
    field: StockTransferFacilityField;
  } | null>(null);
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

  const facilities = facilitiesQuery.data ?? [];
  const defaultSourceFacilityId = facilities[0]?.id ?? "";
  const defaultDestinationFacilityId =
    facilities.find((facility) => facility.id !== defaultSourceFacilityId)?.id ??
    "";

  const form = useForm<StockTransferBatchFormValues>({
    resolver: zodResolver(stockTransferBatchFormSchema),
    defaultValues: stockTransferBatchFormDefaults(
      defaultSourceFacilityId,
      defaultDestinationFacilityId
    ),
    mode: "onSubmit",
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    trigger,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "lines",
  });

  React.useEffect(() => {
    if (draftSession) {
      const draft = readStockTransferDraft();
      if (draft) {
        reset(draft);
        return;
      }
    }
    if (!defaultSourceFacilityId) return;
    reset(
      stockTransferBatchFormDefaults(
        defaultSourceFacilityId,
        defaultDestinationFacilityId
      )
    );
  }, [
    defaultDestinationFacilityId,
    defaultSourceFacilityId,
    draftSession,
    reset,
  ]);

  const watchedForm = useWatch({ control });
  React.useEffect(() => {
    if (!draftSession || isSubmitting) return;
    const handle = window.setTimeout(() => {
      writeStockTransferDraft(getValues());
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
      facilities
        .filter(
          (facility) =>
            parseMasterActiveDisabledStatus(facility.status) !== "disabled"
        )
        .map((facility) => ({
          value: facility.id,
          label: facility.name,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [facilities]
  );

  const itemComboboxGroups = React.useMemo(
    () => stockAdjustmentItemComboboxGroups(itemsCatalog.items),
    [itemsCatalog.items]
  );

  const catalogsLoading =
    facilitiesQuery.isLoading || itemsCatalog.isLoading || inventoryLoading;

  const handleCancel = React.useCallback(() => {
    if (draftSession) {
      clearStockTransferDraft();
    }
    onCancel();
  }, [draftSession, onCancel]);

  const watchedLines = useWatch({ control, name: "lines" }) ?? [];
  const exceedsSourceOnHand = React.useMemo(
    () =>
      stockTransferBatchExceedsSourceOnHand(
        watchedLines,
        onHandLookup,
        defaultSourceFacilityId
      ),
    [defaultSourceFacilityId, onHandLookup, watchedLines]
  );

  const hasZeroQty = React.useMemo(
    () => stockTransferBatchHasZeroQty(watchedLines),
    [watchedLines]
  );

  const saveDisabled =
    isSubmitting || catalogsLoading || exceedsSourceOnHand || hasZeroQty;

  React.useEffect(() => {
    onSaveDisabledChange?.(saveDisabled);
  }, [onSaveDisabledChange, saveDisabled]);

  const onSubmit = handleSubmit(
    async (values) => {
      setApiErrorsByIndex({});
      const entries: {
        index: number;
        request: StockTransferCreateRequest;
      }[] = [];
      const buildErrors: Record<number, string> = {};

      for (let index = 0; index < values.lines.length; index += 1) {
        const line = values.lines[index];
        if (line.itemId.trim() === "") continue;

        const sourceId = effectiveStockTransferSourceFacilityId(
          line,
          defaultSourceFacilityId
        );
        const sourceOnHand =
          resolveOnHandQty(onHandLookup, line.itemId, sourceId) ?? "0";

        const built = stockTransferLineToCreateRequest(line, sourceOnHand);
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
        clearStockTransferDraft();
      }

      if (successCount > 0 && failureCount > 0) {
        const currentLines = getValues("lines");
        const remainingLines = currentLines.filter((_, rowIndex) =>
          failedByOriginalIndex.has(rowIndex)
        );
        reset({
          lines:
            remainingLines.length > 0
              ? remainingLines
              : [
                  createEmptyStockTransferLine(
                    defaultSourceFacilityId,
                    defaultDestinationFacilityId
                  ),
                ],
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

  const saveButton = (
    <Button
      type="submit"
      variant="saveSubmit"
      size={showInlineActions ? "default" : "sm"}
      disabled={saveDisabled}
      title={
        exceedsSourceOnHand ?
          STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE
        : hasZeroQty ?
          STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE
        : undefined
      }
    >
      {isSubmitting ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Saving…
        </>
      ) : (
        "Save transfers"
      )}
    </Button>
  );

  const formFields = (
    <section className="flex flex-col gap-3">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          Transfer items
        </p>
      {exceedsSourceOnHand ? (
        <p
          role="alert"
          className="text-destructive border-destructive/30 bg-destructive/5 rounded-lg border px-3 py-2 text-sm"
        >
          {STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE}
        </p>
      ) : null}
      {hasZeroQty ? (
        <p
          role="alert"
          className="text-destructive border-destructive/30 bg-destructive/5 rounded-lg border px-3 py-2 text-sm"
        >
          {STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE}
        </p>
      ) : null}
      <div
        className={cn(
          GLASS_TABLE_SHELL_CLASS,
          "overflow-x-auto max-md:max-w-[100vw] max-md:-mx-1 max-md:px-1"
        )}
      >
        <Table className={TABLE_CLASS}>
          <TableHeader>
            <TableRow>
              <TableSerialHead className={cn(headClass, col.serial)} />
              <TableHead className={cn(headClass, col.item)}>
                Item code / name
                <RequiredMark />
              </TableHead>
              <TableHead className={cn(headClass, col.status)}>Item status</TableHead>
              <TableHead className={cn(headClass, col.from)}>
                From
                <RequiredMark />
              </TableHead>
              <TableHead className={cn(headClass, col.to)}>
                To
                <RequiredMark />
              </TableHead>
              <TableHead className={cn(headClass, col.onHand)}>
                On hand
              </TableHead>
              <TableHead className={cn(headClass, col.qty)}>
                Qty
                <RequiredMark />
              </TableHead>
              <TableHead className={cn(headClass, col.remarks)}>
                Remarks
                <RequiredMark />
              </TableHead>
              <TableHead
                className={cn(headClass, col.actions)}
                aria-label="Row actions"
              />
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <TableRow key={field.id}>
                <TableSerialCell serial={index + 1} />
                <TransferLineCells
                  index={index}
                  control={control}
                  register={register}
                  setValue={setValue}
                  trigger={trigger}
                  errors={errors}
                  itemComboboxGroups={itemComboboxGroups}
                  facilityOptions={facilityOptions}
                  onHandLookup={onHandLookup}
                  itemStatusLookup={itemStatusLookup}
                  apiError={apiErrorsByIndex[index]}
                  defaultSourceFacilityId={defaultSourceFacilityId}
                  defaultDestinationFacilityId={defaultDestinationFacilityId}
                  facilitiesLoading={facilitiesQuery.isLoading}
                  canCreateFacility={canCreateFacility}
                  onCreateFacilityForLine={(lineIndex, field) =>
                    setFacilityCreateTarget({ lineIndex, field })
                  }
                  canCreateItem={canCreateItem}
                  onCreateItemForLine={setItemCreateLineIndex}
                />
                <TableCell className={cn(bodyCell, col.actions)}>
                  <div
                    className={cn(controlWrap, "justify-end gap-0.5")}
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
                            createEmptyStockTransferLine(
                              defaultSourceFacilityId,
                              defaultDestinationFacilityId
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
      open={facilityCreateTarget !== null}
      onOpenChange={(open) => {
        if (!open) setFacilityCreateTarget(null);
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
          if (facilityCreateTarget) {
            setValue(
              `lines.${facilityCreateTarget.lineIndex}.${facilityCreateTarget.field}`,
              created.id,
              { shouldDirty: true }
            );
          }
          setFacilityCreateTarget(null);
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
            {saveButton}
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
          <h2 className="text-xl font-semibold tracking-tight">New Transfer</h2>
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
              {saveButton}
            </div>
          ) : null}
        </form>
      </div>
      {itemCreateDialog}
      {facilityCreateDialog}
    </>
  );
}