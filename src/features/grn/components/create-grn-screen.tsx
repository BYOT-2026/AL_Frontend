"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import {
  GrnLineItemColumnHeader,
  GrnLineItemSelect,
} from "@/features/grn/components/grn-line-item-select";
import { RemarksText } from "@/components/shared/remarks-table-cell";
import { TableSerialCell, TableSerialHead } from "@/components/shared/table-serial-column";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GrnInvoiceCaptureToolbar } from "@/features/grn/components/grn-invoice-capture-toolbar";
import { GrnInvoiceQtyKpiCards } from "@/features/grn/components/grn-invoice-qty-kpi-cards";
import { useExtractGrnInvoice } from "@/features/grn/hooks/use-extract-grn-invoice";
import {
  grnLineFieldWidths,
  grnSupplierFieldWidths,
} from "@/features/grn/lib/grn-form-field-widths";
import {
  grnLinesShowInvoiceCaptureColumns,
  viewGrnInvoiceLine,
} from "@/features/grn/model/grn-invoice-line-view";
import {
  grnLineHasInvoiceCapture,
  summarizeGrnInvoiceQty,
} from "@/features/grn/model/grn-invoice-qty-summary";
import { applyInvoiceExtraction } from "@/features/grn/model/match-invoice-extraction";
import {
  CREATE_GRN_FORM_ID,
  createEmptyGrnLine,
  formatIsoDateLocal,
  grnFormDefaults,
  grnFormSchema,
  parseIsoDateLocal,
  type GrnFormLineValues,
  type GrnFormValues,
} from "@/features/grn/model/grn-form.schema";
import type { Item } from "@/features/item/model/item.types";
import {
  firstFormErrorMessage,
  focusFirstError,
  formFieldErrorMessage,
} from "@/lib/forms/focus";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";
import { sanitizePositiveInventoryQtyInput } from "@/lib/inventory/inventory-qty-math";
import {
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { DOCUMENT_REVIEW_FIELDSET_CLASS } from "@/lib/document-review-styles";
import {
  MOBILE_ERP_LINE_COL_CLASS,
  MOBILE_ERP_LINE_TABLE_SCROLL_CLASS,
  MOBILE_ERP_TABLE_SHELL_SCROLL_CLASS,
} from "@/lib/mobile-layout";
import { cn } from "@/lib/utils";

export type CreateGrnScreenProps = {
  className?: string;
  formId?: string;
  defaultFacilityId?: string;
  supplierOptions: { value: string; label: string }[];
  suppliersLoading?: boolean;
  facilityOptions: { value: string; label: string }[];
  facilitiesLoading?: boolean;
  itemComboboxGroups: ItemComboboxGroup[];
  stockItems: Item[];
  catalogsEnabled?: boolean;
  isSaving?: boolean;
  isSubmitting?: boolean;
  /** When false, Save/Submit render only via `ref` or external header actions. */
  showInlineActions?: boolean;
  initialValues?: GrnFormValues;
  readOnly?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onCreateSupplier?: () => void;
  onCreateItem?: (lineIndex: number) => void;
  onEditLineItem?: (lineIndex: number) => void;
  onCreateFacility?: (lineIndex: number) => void;
  onSave: (values: GrnFormValues) => Promise<void>;
  onSubmitGrn: (values: GrnFormValues) => Promise<void>;
  /** When set, validated submit opens confirmation instead of calling `onSubmitGrn` immediately. */
  onRequestSubmitGrn?: () => void;
};

export type CreateGrnScreenHandle = {
  save: () => void;
  /** Validates the form, then runs `onRequestSubmitGrn` when provided. */
  requestSubmitGrn: () => void;
  /** Validates the form, then calls `onSubmitGrn`. */
  submitGrn: () => void;
  getValues: () => GrnFormValues;
  selectSupplier: (supplierId: string) => void;
  selectLineItem: (lineIndex: number, itemId: string) => void;
  selectLineFacility: (lineIndex: number, facilityId: string) => void;
};

const GRN_TABLE_SHELL_CLASS = cn(
  GLASS_TABLE_SHELL_CLASS,
  "w-full max-w-full overflow-x-auto overscroll-x-contain",
  MOBILE_ERP_TABLE_SHELL_SCROLL_CLASS
);
const GRN_TABLE_HEAD_CLASS =
  "text-center text-xs font-medium whitespace-nowrap first:text-left nth-[2]:text-left md:text-sm";
const LINE_CONTROL_CELL_CLASS =
  "py-2 text-center align-middle first:text-left nth-[2]:text-left";
/** Supplier / invoice header — all columns left (capture cols break ERP “first two” rule). */
const GRN_SUPPLIER_TABLE_HEAD_CLASS =
  "text-left text-xs font-medium whitespace-nowrap md:text-sm";
const GRN_SUPPLIER_CELL_CLASS = "py-2 align-middle text-left";
const GRN_SUPPLIER_TABLE_LAYOUT_CLASS =
  "[&_[data-slot=table-head]]:text-left [&_[data-slot=table-cell]]:text-left";
const GRN_LINE_ITEM_ALIGN_CLASS = "text-left";
const GRN_LINE_COL = {
  serial: cn("w-12 min-w-12 whitespace-nowrap", MOBILE_ERP_LINE_COL_CLASS),
  extractedName: cn("whitespace-normal", MOBILE_ERP_LINE_COL_CLASS),
  invoiceQty: cn("whitespace-nowrap", MOBILE_ERP_LINE_COL_CLASS),
  match: cn("whitespace-nowrap", MOBILE_ERP_LINE_COL_CLASS),
  item: cn("min-w-[14rem]", MOBILE_ERP_LINE_COL_CLASS),
  inwardQty: cn("whitespace-nowrap", MOBILE_ERP_LINE_COL_CLASS),
  facility: cn("whitespace-nowrap min-w-[9rem]", MOBILE_ERP_LINE_COL_CLASS),
  actions: cn(
    "min-w-[4.5rem] whitespace-nowrap",
    MOBILE_ERP_LINE_COL_CLASS
  ),
} as const;
const GRN_SUPPLIER_COL = {
  invoiceSupplier: cn("whitespace-normal min-w-[10rem]", MOBILE_ERP_LINE_COL_CLASS),
  status: cn("whitespace-nowrap", MOBILE_ERP_LINE_COL_CLASS),
  supplier: cn("min-w-[12rem]", MOBILE_ERP_LINE_COL_CLASS),
  invoiceNo: cn("whitespace-normal min-w-[9rem]", MOBILE_ERP_LINE_COL_CLASS),
  invoiceDate: cn("whitespace-nowrap min-w-[9rem]", MOBILE_ERP_LINE_COL_CLASS),
} as const;

function grnTableClassName(
  variant: "supplier" | "lines",
  withInvoiceCapture: boolean
) {
  const mobileMinRem =
    variant === "lines"
      ? withInvoiceCapture
        ? 52
        : 36
      : withInvoiceCapture
        ? 44
        : 36;
  const minWidth = withInvoiceCapture
    ? cn("min-w-0", `max-md:min-w-[${mobileMinRem}rem]`)
    : "min-w-[36rem]";
  const layout = withInvoiceCapture ? "table-fixed" : "table-auto";
  const shared = cn(
    ERP_DATA_TABLE_CLASS,
    minWidth,
    "w-full",
    layout,
    MOBILE_ERP_LINE_TABLE_SCROLL_CLASS
  );
  if (variant === "supplier") {
    return cn(shared, GRN_SUPPLIER_TABLE_LAYOUT_CLASS);
  }
  return shared;
}

function grnDynamicFieldStyle(
  widthCh: string,
  allowGrow = false
): React.CSSProperties {
  return allowGrow
    ? { minWidth: widthCh, width: "max-content" }
    : { width: widthCh, minWidth: widthCh, maxWidth: widthCh };
}

function GrnDynamicFieldWrap({
  widthCh,
  className,
  children,
  allowGrow = false,
}: {
  widthCh: string;
  className?: string;
  children: React.ReactNode;
  /** Lets combobox + Edit Item extend past the measured ch width. */
  allowGrow?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-h-8 w-full min-w-0 items-center",
        className
      )}
      style={grnDynamicFieldStyle(widthCh, allowGrow)}
    >
      {children}
    </div>
  );
}
const GRN_FIELD_ERROR_CLASS = "text-destructive mt-1 text-xs";

function GrnRequiredColumnMarker() {
  return <span className="text-destructive"> *</span>;
}

export const CreateGrnScreen = React.forwardRef<
  CreateGrnScreenHandle,
  CreateGrnScreenProps
>(function CreateGrnScreen(
  {
    className,
    formId = CREATE_GRN_FORM_ID,
    defaultFacilityId = "",
    supplierOptions,
    suppliersLoading = false,
    facilityOptions,
    facilitiesLoading = false,
    itemComboboxGroups,
    stockItems,
    catalogsEnabled = true,
    isSaving = false,
    isSubmitting = false,
    showInlineActions = true,
    initialValues,
    readOnly = false,
    onCreateSupplier,
    onCreateItem,
    onEditLineItem,
    onCreateFacility,
    onDirtyChange,
    onSave,
    onSubmitGrn,
    onRequestSubmitGrn,
  },
  ref
) {
  const form = useForm<GrnFormValues>({
    resolver: zodResolver(grnFormSchema),
    defaultValues: initialValues ?? grnFormDefaults(defaultFacilityId),
    mode: "onSubmit",
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = form;

  React.useEffect(() => {
    if (initialValues) {
      reset(initialValues);
      return;
    }
    if (!readOnly) {
      reset(grnFormDefaults(defaultFacilityId));
    }
  }, [defaultFacilityId, initialValues, readOnly, reset]);

  const extractInvoice = useExtractGrnInvoice();
  const [attachedFileName, setAttachedFileName] = React.useState<string | null>(
    null
  );

  const watchedLines = useWatch({ control, name: "lines" }) ?? [];
  const watchedSupplierId = useWatch({ control, name: "supplierId" }) ?? "";
  const watchedSupplierInvoiceNo =
    useWatch({ control, name: "supplierInvoiceNo" }) ?? "";
  const watchedInvoiceDate = useWatch({ control, name: "invoiceDate" }) ?? "";
  const extractedSupplierName = useWatch({ control, name: "extractedSupplierName" });
  const supplierMatchStatus = useWatch({ control, name: "supplierMatchStatus" });
  const qtySummary = summarizeGrnInvoiceQty(watchedLines);
  const supplierFieldWidths = React.useMemo(
    () =>
      grnSupplierFieldWidths({
        supplierId: watchedSupplierId,
        supplierInvoiceNo: watchedSupplierInvoiceNo,
        invoiceDate: watchedInvoiceDate,
        extractedSupplierName,
        supplierOptions,
      }),
    [
      extractedSupplierName,
      supplierOptions,
      watchedInvoiceDate,
      watchedSupplierId,
      watchedSupplierInvoiceNo,
    ]
  );
  const lineFieldWidths = React.useMemo(
    () =>
      grnLineFieldWidths({
        lines: watchedLines,
        itemComboboxGroups,
        facilityOptions,
      }),
    [facilityOptions, itemComboboxGroups, watchedLines]
  );

  const showSupplierInvoiceColumn = Boolean(extractedSupplierName?.trim());
  const showLineInvoiceColumns = grnLinesShowInvoiceCaptureColumns(watchedLines);
  const showInvoiceCaptureSummary =
    showSupplierInvoiceColumn || showLineInvoiceColumns;
  const supplierTableClass = grnTableClassName(
    "supplier",
    showSupplierInvoiceColumn
  );
  const linesTableClass = grnTableClassName("lines", showLineInvoiceColumns);
  const linesErrorMessage = formFieldErrorMessage(
    errors.lines as Parameters<typeof formFieldErrorMessage>[0]
  );

  const { fields, append, remove } = useFieldArray({
    control,
    name: "lines",
  });

  React.useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const notifyValidationFailure = React.useCallback(
    (invalid: Parameters<typeof focusFirstError>[0], title: string) => {
      focusFirstError(invalid);
      const description = firstFormErrorMessage(invalid);
      toast.error(title, {
        description:
          description ?? "Complete the required fields before continuing.",
      });
    },
    []
  );

  const runSave = handleSubmit(
    async (values) => {
      await onSave(values);
      reset(values);
    },
    (invalid) => notifyValidationFailure(invalid, "Could not save draft")
  );

  const runSubmit = handleSubmit(
    async (values) => {
      await onSubmitGrn(values);
      reset(values);
    },
    (invalid) =>
      notifyValidationFailure(invalid, "Complete the required fields before submitting")
  );

  const runRequestSubmit = handleSubmit(
    () => {
      onRequestSubmitGrn?.();
    },
    (invalid) =>
      notifyValidationFailure(invalid, "Complete the required fields before submitting")
  );

  const onFormSubmit = React.useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const submitter = (event.nativeEvent as SubmitEvent).submitter;
      const action =
        submitter instanceof HTMLButtonElement
          ? submitter.dataset.action
          : undefined;
      if (action === "submit-grn") {
        if (onRequestSubmitGrn) {
          void runRequestSubmit();
        } else {
          void runSubmit();
        }
        return;
      }
      void runSave();
    },
    [onRequestSubmitGrn, runRequestSubmit, runSave, runSubmit]
  );

  const pending = isSaving || isSubmitting;

  const handleInvoiceFile = React.useCallback(
    async (file: File) => {
      setAttachedFileName(file.name);
      const readingToastId = toast.loading("Reading invoice…");
      try {
        const extraction = await extractInvoice.mutateAsync(file);
        toast.dismiss(readingToastId);
        const applied = applyInvoiceExtraction({
          extraction,
          supplierOptions,
          stockItems,
          defaultFacilityId,
          previous: getValues(),
        });
        reset(applied.values);
        const parts: string[] = [];
        if (applied.matchedLineCount > 0) {
          parts.push(`${applied.matchedLineCount} item line(s) matched`);
        }
        if (applied.unmatchedLineCount > 0) {
          parts.push(`${applied.unmatchedLineCount} item line(s) need mapping`);
        }
        if (applied.values.supplierMatchStatus === "unmatched") {
          parts.push("supplier needs mapping");
        }
        toast.success("Invoice details applied", {
          description:
            parts.length > 0 ? parts.join(" · ") : "Review the form before saving.",
        });
      } catch (error) {
        toast.dismiss(readingToastId);
        toast.error("Could not read invoice", {
          description:
            error instanceof Error ? error.message : "Try another file.",
        });
      }
    },
    [
      defaultFacilityId,
      extractInvoice,
      getValues,
      reset,
      stockItems,
      supplierOptions,
    ]
  );

  const handleSupplierChange = React.useCallback(
    (supplierId: string) => {
      setValue("supplierId", supplierId, { shouldDirty: true });
      const extractedName = getValues("extractedSupplierName")?.trim();
      if (supplierId.trim() && extractedName) {
        setValue("supplierMatchStatus", "matched", { shouldDirty: true });
      }
    },
    [getValues, setValue]
  );

  const selectLineFacility = React.useCallback(
    (lineIndex: number, facilityId: string) => {
      setValue(`lines.${lineIndex}.facilityId`, facilityId, {
        shouldDirty: true,
      });
    },
    [setValue]
  );

  const handleLineItemChange = React.useCallback(
    (index: number, itemId: string) => {
      const line = getValues(`lines.${index}`);
      const trimmedItemId = itemId.trim();
      const fromInvoiceCapture = grnLineHasInvoiceCapture(line);
      const nextQty =
        trimmedItemId && line.invoiceQty?.trim() && !line.qty?.trim()
          ? formatInventoryQtyForFormInput(line.invoiceQty)
          : line.qty;
      let matchStatus = line.matchStatus;
      if (fromInvoiceCapture) {
        matchStatus = trimmedItemId ? "matched" : "unmatched";
      }
      setValue(
        `lines.${index}`,
        {
          ...line,
          itemId,
          qty: nextQty,
          matchStatus,
        },
        { shouldDirty: true }
      );
    },
    [getValues, setValue]
  );

  React.useImperativeHandle(
    ref,
    () => ({
      save: () => {
        void runSave();
      },
      requestSubmitGrn: () => {
        if (onRequestSubmitGrn) {
          void runRequestSubmit();
          return;
        }
        void runSubmit();
      },
      submitGrn: () => {
        void runSubmit();
      },
      getValues,
      selectSupplier: handleSupplierChange,
      selectLineItem: handleLineItemChange,
      selectLineFacility,
    }),
    [
      getValues,
      handleLineItemChange,
      handleSupplierChange,
      onRequestSubmitGrn,
      runRequestSubmit,
      runSave,
      runSubmit,
      selectLineFacility,
    ]
  );

  const supplierCreateFooter = onCreateSupplier
    ? {
        label: "+ New Supplier",
        onSelect: onCreateSupplier,
      }
    : undefined;

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="w-full min-w-0 flex-1 gap-6">
        <form
          id={formId}
          className="flex w-full min-w-0 flex-col gap-6"
          onSubmit={onFormSubmit}
        >
          <fieldset
            disabled={readOnly}
            className={cn(
              "m-0 flex min-w-0 flex-col gap-6 border-0 p-0",
              readOnly && DOCUMENT_REVIEW_FIELDSET_CLASS
            )}
          >
          {!readOnly ? (
            <GrnInvoiceCaptureToolbar
              disabled={pending}
              isExtracting={extractInvoice.isPending}
              attachedFileName={attachedFileName}
              onFileSelected={(file) => void handleInvoiceFile(file)}
            />
          ) : null}
          <div className={GRN_TABLE_SHELL_CLASS}>
            <Table
              className={supplierTableClass}
              aria-label="Supplier and invoice header"
            >
              {showSupplierInvoiceColumn ? (
                <colgroup className="max-md:hidden">
                  <col className="w-[min(16rem,28%)]" />
                  <col className="w-28" />
                  <col />
                  <col className="w-[min(11rem,22%)]" />
                  <col className="w-36" />
                </colgroup>
              ) : null}
              <TableHeader>
                <TableRow>
                  {showSupplierInvoiceColumn ? (
                    <TableHead
                      className={cn(
                        GRN_SUPPLIER_TABLE_HEAD_CLASS,
                        GRN_SUPPLIER_COL.invoiceSupplier
                      )}
                    >
                      Extracted Supplier
                    </TableHead>
                  ) : null}
                  {showSupplierInvoiceColumn ? (
                    <TableHead
                      className={cn(
                        GRN_SUPPLIER_TABLE_HEAD_CLASS,
                        GRN_SUPPLIER_COL.status
                      )}
                    >
                      Status
                    </TableHead>
                  ) : null}
                  <TableHead
                    className={cn(
                      GRN_SUPPLIER_TABLE_HEAD_CLASS,
                      GRN_SUPPLIER_COL.supplier
                    )}
                  >
                    Supplier
                    <GrnRequiredColumnMarker />
                  </TableHead>
                  <TableHead
                    className={cn(
                      GRN_SUPPLIER_TABLE_HEAD_CLASS,
                      GRN_SUPPLIER_COL.invoiceNo
                    )}
                  >
                    Invoice Number
                    <GrnRequiredColumnMarker />
                  </TableHead>
                  <TableHead
                    className={cn(
                      GRN_SUPPLIER_TABLE_HEAD_CLASS,
                      GRN_SUPPLIER_COL.invoiceDate
                    )}
                  >
                    Invoice Date
                    <GrnRequiredColumnMarker />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  {showSupplierInvoiceColumn ? (
                    <TableCell
                      className={cn(
                        GRN_SUPPLIER_CELL_CLASS,
                        GRN_SUPPLIER_COL.invoiceSupplier,
                        "whitespace-normal"
                      )}
                    >
                      {extractedSupplierName?.trim() ? (
                        <RemarksText
                          remarks={extractedSupplierName.trim()}
                          className="text-sm leading-snug"
                          maxWidthClass="max-w-full"
                        />
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
                  ) : null}
                  {showSupplierInvoiceColumn ? (
                    <TableCell
                      className={cn(
                        GRN_SUPPLIER_CELL_CLASS,
                        GRN_SUPPLIER_COL.status
                      )}
                    >
                      {supplierMatchStatus ? (
                        <StatusBadge
                          status={
                            supplierMatchStatus === "matched"
                              ? "Matched"
                              : "Unmatched"
                          }
                          tone={
                            supplierMatchStatus === "matched"
                              ? "success"
                              : "warning"
                          }
                          compact
                        />
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
                  ) : null}
                  <TableCell
                    className={cn(
                      GRN_SUPPLIER_CELL_CLASS,
                      GRN_SUPPLIER_COL.supplier
                    )}
                  >
                    <GrnDynamicFieldWrap widthCh={supplierFieldWidths.supplier}>
                      <Controller
                        control={control}
                        name="supplierId"
                        render={({ field }) => (
                          <SearchableSelect
                            id="grn-supplier"
                            value={field.value}
                            onValueChange={handleSupplierChange}
                            placeholder={
                              suppliersLoading
                                ? "Loading suppliers…"
                                : supplierMatchStatus === "unmatched"
                                  ? "Map to supplier…"
                                  : "Select supplier…"
                            }
                            searchPlaceholder="Search suppliers…"
                            options={supplierOptions}
                            footerAction={supplierCreateFooter}
                            aria-invalid={Boolean(errors.supplierId)}
                            aria-required
                          />
                        )}
                      />
                    </GrnDynamicFieldWrap>
                    {errors.supplierId?.message ? (
                      <p className={GRN_FIELD_ERROR_CLASS} role="alert">
                        {errors.supplierId.message}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell
                    className={cn(
                      GRN_SUPPLIER_CELL_CLASS,
                      GRN_SUPPLIER_COL.invoiceNo
                    )}
                  >
                    <GrnDynamicFieldWrap widthCh={supplierFieldWidths.invoiceNo}>
                      <Input
                        id="grn-invoice-no"
                        className="h-8 w-full min-w-0 font-mono text-sm tabular-nums"
                        placeholder="e.g. INV-2401"
                        aria-invalid={Boolean(errors.supplierInvoiceNo)}
                        aria-required
                        {...register("supplierInvoiceNo")}
                      />
                    </GrnDynamicFieldWrap>
                    {errors.supplierInvoiceNo?.message ? (
                      <p className={GRN_FIELD_ERROR_CLASS} role="alert">
                        {errors.supplierInvoiceNo.message}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell
                    className={cn(
                      GRN_SUPPLIER_CELL_CLASS,
                      GRN_SUPPLIER_COL.invoiceDate
                    )}
                  >
                    <GrnDynamicFieldWrap
                      widthCh={supplierFieldWidths.invoiceDate}
                      className="justify-start"
                    >
                      <Controller
                        control={control}
                        name="invoiceDate"
                        render={({ field }) => (
                          <DatePicker
                            id="grn-invoice-date"
                            date={parseIsoDateLocal(field.value)}
                            onChange={(next) =>
                              field.onChange(
                                next ? formatIsoDateLocal(next) : ""
                              )
                            }
                            aria-label="Invoice Date"
                            aria-required
                            className="h-8 w-full"
                          />
                        )}
                      />
                    </GrnDynamicFieldWrap>
                    {errors.invoiceDate?.message ? (
                      <p className={GRN_FIELD_ERROR_CLASS} role="alert">
                        {errors.invoiceDate.message}
                      </p>
                    ) : null}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <GrnInvoiceQtyKpiCards
            summary={qtySummary}
            showCaptureKpis={showInvoiceCaptureSummary}
          />

          <div className="flex flex-col gap-3">
            {linesErrorMessage ? (
              <p
                className="text-destructive text-sm"
                role="alert"
                data-form-error-for="lines"
              >
                {linesErrorMessage}
              </p>
            ) : null}
            <div className={GRN_TABLE_SHELL_CLASS}>
              <Table className={linesTableClass} aria-label="GRN lines">
                {showLineInvoiceColumns ? (
                  <colgroup className="max-md:hidden">
                    <col className="w-12" />
                    <col className="w-[min(11rem,22%)]" />
                    <col className="w-24" />
                    <col className="w-28" />
                    <col />
                    <col className="w-28" />
                    <col className="w-[min(11rem,18%)]" />
                    <col className="w-[4.5rem]" />
                  </colgroup>
                ) : null}
                <TableHeader>
                  <TableRow>
                    <TableSerialHead className={GRN_LINE_COL.serial} />
                    {showLineInvoiceColumns ? (
                      <TableHead
                        className={cn(
                          GRN_TABLE_HEAD_CLASS,
                          GRN_LINE_COL.extractedName
                        )}
                      >
                        Extracted Item
                      </TableHead>
                    ) : null}
                    {showLineInvoiceColumns ? (
                      <TableHead
                        className={cn(
                          GRN_TABLE_HEAD_CLASS,
                          GRN_LINE_COL.invoiceQty
                        )}
                      >
                        Extracted Qty
                      </TableHead>
                    ) : null}
                    {showLineInvoiceColumns ? (
                      <TableHead
                        className={cn(GRN_TABLE_HEAD_CLASS, GRN_LINE_COL.match)}
                      >
                        Status
                      </TableHead>
                    ) : null}
                    <TableHead
                      className={cn(
                        GRN_TABLE_HEAD_CLASS,
                        GRN_LINE_COL.item,
                        showLineInvoiceColumns && GRN_LINE_ITEM_ALIGN_CLASS
                      )}
                    >
                      <GrnDynamicFieldWrap
                        widthCh={lineFieldWidths.item}
                        allowGrow={!readOnly && Boolean(onEditLineItem)}
                      >
                        <GrnLineItemColumnHeader
                          label="Item"
                          required
                          reserveEditSlot={
                            !readOnly && Boolean(onEditLineItem)
                          }
                        />
                      </GrnDynamicFieldWrap>
                    </TableHead>
                    <TableHead
                      className={cn(GRN_TABLE_HEAD_CLASS, GRN_LINE_COL.inwardQty)}
                    >
                      <GrnDynamicFieldWrap
                        widthCh={lineFieldWidths.inwardQty}
                        className="justify-end"
                      >
                        <span>
                          Inward Qty
                          <GrnRequiredColumnMarker />
                        </span>
                      </GrnDynamicFieldWrap>
                    </TableHead>
                    <TableHead
                      className={cn(
                        GRN_TABLE_HEAD_CLASS,
                        GRN_LINE_COL.facility,
                        showLineInvoiceColumns && GRN_LINE_ITEM_ALIGN_CLASS
                      )}
                    >
                      <GrnDynamicFieldWrap widthCh={lineFieldWidths.facility}>
                        Facility
                        <GrnRequiredColumnMarker />
                      </GrnDynamicFieldWrap>
                    </TableHead>
                    <TableHead
                      className={cn(GRN_LINE_COL.actions, GRN_TABLE_HEAD_CLASS)}
                      aria-label="Row actions"
                    />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => {
                    const lineErrors = errors.lines?.[index];
                    const lineValues = watchedLines?.[index];
                    const {
                      isUnmatched,
                      extractedName,
                      extractedInvoiceQty,
                      partNumber,
                      lineMatchStatus,
                    } = viewGrnInvoiceLine(lineValues);
                    return (
                      <TableRow key={field.id}>
                        <TableSerialCell
                          serial={index + 1}
                          className={cn(
                            LINE_CONTROL_CELL_CLASS,
                            GRN_LINE_COL.serial
                          )}
                        />
                        {showLineInvoiceColumns ? (
                          <TableCell
                            className={cn(
                              LINE_CONTROL_CELL_CLASS,
                              GRN_LINE_COL.extractedName,
                              "whitespace-normal"
                            )}
                          >
                            {extractedName ? (
                              <div className="min-w-0 w-full">
                                <RemarksText
                                  remarks={extractedName}
                                  className="text-sm leading-snug"
                                  maxWidthClass="max-w-full"
                                />
                                {partNumber ? (
                                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                                    Part number: {partNumber}
                                  </p>
                                ) : null}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-sm">
                                —
                              </span>
                            )}
                          </TableCell>
                        ) : null}
                        {showLineInvoiceColumns ? (
                          <TableCell
                            className={cn(
                              LINE_CONTROL_CELL_CLASS,
                              GRN_LINE_COL.invoiceQty
                            )}
                          >
                            {extractedInvoiceQty ? (
                              <span className="text-sm font-medium tabular-nums">
                                {extractedInvoiceQty}
                              </span>
                            ) : (
                              <span className="text-muted-foreground text-sm">
                                —
                              </span>
                            )}
                          </TableCell>
                        ) : null}
                        {showLineInvoiceColumns ? (
                          <TableCell
                            className={cn(
                              LINE_CONTROL_CELL_CLASS,
                              GRN_LINE_COL.match
                            )}
                          >
                            {lineMatchStatus ? (
                              <StatusBadge
                                status={
                                  lineMatchStatus === "manual"
                                    ? "Manual Entry"
                                    : lineMatchStatus === "matched"
                                      ? "Matched"
                                      : "Unmatched"
                                }
                                tone={
                                  lineMatchStatus === "manual"
                                    ? "info"
                                    : lineMatchStatus === "matched"
                                      ? "success"
                                      : "warning"
                                }
                                compact
                              />
                            ) : (
                              <span className="text-muted-foreground text-sm">
                                —
                              </span>
                            )}
                          </TableCell>
                        ) : null}
                        <TableCell
                          className={cn(
                            LINE_CONTROL_CELL_CLASS,
                            GRN_LINE_COL.item,
                            showLineInvoiceColumns && GRN_LINE_ITEM_ALIGN_CLASS
                          )}
                        >
                          <GrnDynamicFieldWrap
                            widthCh={lineFieldWidths.item}
                            allowGrow={!readOnly && Boolean(onEditLineItem)}
                          >
                            <Controller
                              control={control}
                              name={`lines.${index}.itemId`}
                              render={({ field: itemField }) => (
                                <GrnLineItemSelect
                                  value={itemField.value}
                                  onValueChange={(value) =>
                                    handleLineItemChange(index, value)
                                  }
                                  groups={itemComboboxGroups}
                                  placeholder={
                                    isUnmatched
                                      ? "Map to item master…"
                                      : catalogsEnabled
                                        ? "Search items…"
                                        : "Loading items…"
                                  }
                                  onCreateItem={
                                    onCreateItem
                                      ? () => onCreateItem(index)
                                      : undefined
                                  }
                                  onEditLineItem={
                                    onEditLineItem
                                      ? () => onEditLineItem(index)
                                      : undefined
                                  }
                                  editDisabled={readOnly}
                                  invalid={Boolean(lineErrors?.itemId)}
                                />
                              )}
                            />
                          </GrnDynamicFieldWrap>
                        </TableCell>
                        <TableCell
                          className={cn(
                            LINE_CONTROL_CELL_CLASS,
                            GRN_LINE_COL.inwardQty
                          )}
                        >
                          {isUnmatched ? (
                            <span
                              className="text-muted-foreground inline-flex h-8 items-center justify-end text-sm tabular-nums"
                              aria-hidden
                            >
                              —
                            </span>
                          ) : (
                            <GrnDynamicFieldWrap
                              widthCh={lineFieldWidths.inwardQty}
                              className="justify-end tabular-nums"
                            >
                              <Input
                                className="h-8 w-full min-w-0 text-center tabular-nums"
                                inputMode="decimal"
                                aria-label="Quantity received"
                                aria-required
                                aria-invalid={Boolean(lineErrors?.qty)}
                                {...register(`lines.${index}.qty`, {
                                  onChange: (event) => {
                                    event.target.value =
                                      sanitizePositiveInventoryQtyInput(
                                        event.target.value
                                      );
                                  },
                                  onBlur: (event) => {
                                    const formatted =
                                      formatInventoryQtyForFormInput(
                                        event.target.value
                                      );
                                    if (formatted !== event.target.value) {
                                      event.target.value = formatted;
                                      setValue(`lines.${index}.qty`, formatted, {
                                        shouldDirty: true,
                                      });
                                    }
                                  },
                                })}
                              />
                            </GrnDynamicFieldWrap>
                          )}
                        </TableCell>
                        <TableCell
                          className={cn(
                            LINE_CONTROL_CELL_CLASS,
                            GRN_LINE_COL.facility,
                            showLineInvoiceColumns && GRN_LINE_ITEM_ALIGN_CLASS
                          )}
                        >
                          <GrnDynamicFieldWrap widthCh={lineFieldWidths.facility}>
                            <Controller
                              control={control}
                              name={`lines.${index}.facilityId`}
                              render={({ field: facilityField }) => (
                                <SearchableSelect
                                  value={facilityField.value}
                                  onValueChange={facilityField.onChange}
                                  placeholder={
                                    facilitiesLoading
                                      ? "Loading…"
                                      : "Select facility…"
                                  }
                                  searchPlaceholder="Search facilities…"
                                  options={facilityOptions}
                                  footerAction={
                                    onCreateFacility
                                      ? {
                                          label: "+ New Facility",
                                          onSelect: () =>
                                            onCreateFacility(index),
                                        }
                                      : undefined
                                  }
                                  aria-invalid={Boolean(lineErrors?.facilityId)}
                                />
                              )}
                            />
                          </GrnDynamicFieldWrap>
                        </TableCell>
                        <TableCell
                          className={cn(
                            LINE_CONTROL_CELL_CLASS,
                            GRN_LINE_COL.actions
                          )}
                        >
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              aria-label="Add line"
                              onClick={() =>
                                append(createEmptyGrnLine(defaultFacilityId))
                              }
                            >
                              <Plus className="size-4" />
                            </Button>
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="ghost"
                              aria-label="Remove line"
                              disabled={fields.length <= 1}
                              onClick={() => remove(index)}
                            >
                              <X className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>

          {showInlineActions ? (
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="submit"
                data-action="save-draft"
                variant="saveSubmit"
                size="sm"
                disabled={pending}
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
                type="submit"
                data-action="submit-grn"
                variant="saveSubmit"
                size="sm"
                disabled={pending}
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
            </div>
          ) : null}
          </fieldset>
        </form>
      </ContentArea>
    </PageContainer>
  );
});