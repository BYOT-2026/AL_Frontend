"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type UseFormReturn,
} from "react-hook-form";
import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import { resolveEnquiryCatalogItemLabel } from "@/features/enquiry/lib/enquiry-item-combobox";
import {
  EnquiryLineItemColumnHeader,
  EnquiryLineItemSelect,
} from "@/features/enquiry/components/enquiry-line-item-select";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { DocumentQuickLinksEdgePill } from "@/components/shared/document-quick-links-edge-pill";
import type { DocumentQuickLink } from "@/components/shared/document-quick-links-rail";
import { ReferencePosSaleField } from "@/components/shared/reference-pos-sale-field";
import { RemarksText } from "@/components/shared/remarks-table-cell";
import { Button } from "@/components/ui/button";
import { DocumentActivityTimelineTab } from "@/features/activity/components/document-activity-timeline-tab";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import { SearchableMultiSelect } from "@/components/ui/searchable-multi-select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EnquiryPartySelect,
  type EnquiryPartyOption,
} from "@/features/enquiry/components/enquiry-party-select";
import { EnquiryDetailsReadonlyFields } from "@/features/enquiry/components/enquiry-details-readonly-fields";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";
import { EnquiryMediaPreview } from "@/features/enquiry/components/enquiry-media-preview";
import type { EnquiryMediaFile } from "@/features/enquiry/model/enquiry.types";
import { EnquiryExtractionStatusBanner } from "@/features/enquiry/components/enquiry-extraction-status-banner";
import { EnquiryRequirementsAttachToolbar } from "@/features/enquiry/components/enquiry-requirements-attach-toolbar";
import type { EnquiryExtraction } from "@/features/enquiry/model/enquiry-extraction.types";
import { EnquiryRequirementsKpiCards } from "@/features/enquiry/components/enquiry-requirements-kpi-cards";
import {
  createEmptyEnquiryLine,
  ENQUIRY_FORM_DEFAULTS,
  enquiryFormSchema,
  sanitizeEnquiryLineQtyInput,
  type EnquiryFormValues,
} from "@/features/enquiry/model/enquiry-form.schema";
import type { EnquiryDetailTab } from "@/features/enquiry/model/enquiry-detail-tab";
import { isEnquiryDraftStatus } from "@/features/enquiry/model/format-enquiry-status";
import {
  enquiryLinesShowExtractColumns,
  viewEnquiryRequirementLine,
} from "@/features/enquiry/model/enquiry-requirement-line-view";
import { summarizeEnquiryRequirementQty } from "@/features/enquiry/model/enquiry-requirement-qty-summary";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import {
  formatInventoryQtyForDisplay,
  formatInventoryQtyForFormInput,
} from "@/lib/inventory/format-inventory-qty";
import {
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { DOCUMENT_REVIEW_FIELDSET_CLASS } from "@/lib/document-review-styles";
import {
  MOBILE_ERP_LINE_COL_CLASS,
  MOBILE_ERP_LINE_TABLE_SCROLL_CLASS,
  MOBILE_ERP_TABLE_SHELL_SCROLL_CLASS,
  erpFixedLineTableClass,
} from "@/lib/mobile-layout";
import {
  filterDocumentLineItemGroups,
  takenDocumentLineItemIds,
} from "@/lib/document-line-uniqueness";
import { cn } from "@/lib/utils";

export const CREATE_ENQUIRY_FORM_ID = "create-enquiry-form";

const ENQUIRY_REQ_TABLE_SHELL_CLASS = cn(
  GLASS_TABLE_SHELL_CLASS,
  "w-full max-w-full overflow-x-auto overscroll-x-contain",
  MOBILE_ERP_TABLE_SHELL_SCROLL_CLASS
);
const ENQUIRY_REQ_TABLE_HEAD_CLASS =
  "align-middle text-center text-xs font-medium leading-tight first:text-left nth-[2]:text-left md:text-sm";
const ENQUIRY_REQ_TABLE_HEADER_ALIGN_CLASS =
  "[&_[data-slot=table-head]]:align-middle [&_[data-slot=table-head]]:text-center [&_[data-slot=table-head]:first-child]:text-left [&_[data-slot=table-cell]:first-child]:text-left [&_[data-slot=table-head]:nth-child(2)]:text-left [&_[data-slot=table-cell]:nth-child(2)]:text-left";

const ENQUIRY_REQ_LINE_CELL_CLASS =
  "py-2 align-middle text-center first:text-left nth-[2]:text-left";
/** ~5-digit inward qty (tabular). */
const ENQUIRY_REQ_QTY_COL_CLASS =
  "w-[4.5rem] max-w-[4.5rem] whitespace-nowrap tabular-nums";

const ENQUIRY_REQ_EXTRACTED_QTY_COL_CLASS =
  "w-[4.5rem] max-w-[4.5rem] whitespace-nowrap tabular-nums";

const ENQUIRY_REQ_LINE_COL = {
  extractedName: cn("max-w-[11rem] min-w-[9rem]", MOBILE_ERP_LINE_COL_CLASS),
  extractedQty: cn(
    ENQUIRY_REQ_EXTRACTED_QTY_COL_CLASS,
    MOBILE_ERP_LINE_COL_CLASS
  ),
  match: cn("min-w-[8.5rem] whitespace-nowrap", MOBILE_ERP_LINE_COL_CLASS),
  item: cn("min-w-[17rem] text-center", MOBILE_ERP_LINE_COL_CLASS),
  qty: cn(ENQUIRY_REQ_QTY_COL_CLASS, MOBILE_ERP_LINE_COL_CLASS),
  actions: cn(
    "w-[5.5rem] min-w-[5.5rem] whitespace-nowrap",
    MOBILE_ERP_LINE_COL_CLASS
  ),
  serial: cn("w-12 min-w-12 whitespace-nowrap", MOBILE_ERP_LINE_COL_CLASS),
} as const;

/** Extracted BOQ lines — full width on desktop; horizontal scroll below ~54rem. */
const ENQUIRY_REQ_TABLE_EXTRACT_EDIT_CLASS = cn(
  "w-full",
  erpFixedLineTableClass(54)
);
const ENQUIRY_REQ_TABLE_EXTRACT_VIEW_WIDE_CLASS = cn(
  "w-full table-fixed",
  MOBILE_ERP_LINE_TABLE_SCROLL_CLASS,
  "max-md:min-w-[54rem]"
);
const ENQUIRY_REQ_TABLE_EXTRACT_VIEW_COMPACT_CLASS = cn(
  "w-full table-fixed",
  MOBILE_ERP_LINE_TABLE_SCROLL_CLASS,
  "max-md:min-w-[36rem]"
);
const ENQUIRY_REQ_TABLE_MIN_WIDTH_MANUAL_CLASS = cn(
  "w-full",
  erpFixedLineTableClass(36)
);

/** Page scroll; media stays pinned beside the table on lg+. */
const ENQUIRY_REQ_WORKSPACE_CLASS =
  "grid w-full grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] lg:items-start";

const ENQUIRY_MEDIA_PREVIEW_STICKY_CLASS =
  "lg:sticky lg:top-28 lg:z-10 lg:max-h-[calc(100dvh-7rem)] lg:min-h-0 lg:overflow-hidden";

const ENQUIRY_REQ_TABLE_COLUMN_CLASS = "flex min-w-0 w-full flex-col gap-3";

export type CreateEnquiryScreenProps = {
  className?: string;
  activeTab?: EnquiryDetailTab;
  onTabChange?: (tab: EnquiryDetailTab) => void;
  readOnly?: boolean;
  enquiryStatus?: string | null;
  /** Submitted enquiry header from GET — drives readonly details labels. */
  enquiryDetail?: Enquiry | null;
  defaultValues?: EnquiryFormValues;
  partyOptions: EnquiryPartyOption[];
  partyOptionsLoading?: boolean;
  executiveOptions: { value: string; label: string }[];
  executivesLoading?: boolean;
  itemComboboxGroups: ItemComboboxGroup[];
  itemsCatalogLoading?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onEditParty?: () => void;
  onNewLead?: () => void;
  quickLinks?: DocumentQuickLink[];
  activityReferenceId?: string | null;
  activityDocumentNumber?: string | null;
  activityStageLabel?: string | null;
  activityQueriesEnabled?: boolean;
  activityFocusId?: string | null;
  onActivityFocusHandled?: () => void;
  requirementMediaFiles?: readonly EnquiryMediaFile[];
  extractions?: readonly EnquiryExtraction[];
  retryingExtractionId?: string | null;
  onRetryExtraction?: (extractionId: string) => void;
  /** Shown when a file was attached but GET `media_files` is not loaded yet. */
  requirementsPendingPreviewName?: string | null;
  requirementsUploadPending?: boolean;
  onBeforeRequirementsUpload?: () => boolean;
  onRequirementsFileSelected?: (file: File) => void | Promise<void>;
  onCreateMock?: (lineIndex: number) => void;
  onEditLineItem?: (lineIndex: number) => void;
  ledgersContent?: React.ReactNode;
};

export type CreateEnquiryScreenHandle = {
  getValues: () => EnquiryFormValues;
  resetForm: (values: EnquiryFormValues) => void;
  replaceLines: (lines: EnquiryFormValues["lines"]) => void;
  form: UseFormReturn<EnquiryFormValues>;
  selectLineCatalogItem: (lineIndex: number, catalogItemKey: string) => void;
};

export const CreateEnquiryScreen = React.forwardRef<
  CreateEnquiryScreenHandle,
  CreateEnquiryScreenProps
>(function CreateEnquiryScreen(
  {
    className,
    activeTab = "details",
    onTabChange,
    readOnly = false,
    enquiryStatus,
    enquiryDetail = null,
    defaultValues = ENQUIRY_FORM_DEFAULTS as EnquiryFormValues,
    partyOptions,
    partyOptionsLoading = false,
    executiveOptions,
    executivesLoading = false,
    itemComboboxGroups,
    itemsCatalogLoading = false,
    onDirtyChange,
    onEditParty,
    onNewLead,
    quickLinks = [],
    requirementMediaFiles = [],
    extractions = [],
    retryingExtractionId = null,
    onRetryExtraction,
    requirementsPendingPreviewName = null,
    requirementsUploadPending = false,
    onBeforeRequirementsUpload,
    onRequirementsFileSelected,
    onCreateMock,
    onEditLineItem,
    activityReferenceId = null,
    activityDocumentNumber = null,
    activityStageLabel = null,
    activityQueriesEnabled = false,
    activityFocusId = null,
    onActivityFocusHandled,
    ledgersContent = null,
  },
  ref
) {
  const form = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const {
    control,
    register,
    reset,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = form;

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "lines",
  });

  const selectLineCatalogItem = React.useCallback(
    (lineIndex: number, catalogItemKey: string) => {
      setValue(`lines.${lineIndex}.catalogItemKey`, catalogItemKey, {
        shouldDirty: true,
      });
    },
    [setValue]
  );

  React.useImperativeHandle(ref, () => ({
    getValues,
    resetForm: (values) => reset(values),
    replaceLines: (lines) => replace(lines),
    form,
    selectLineCatalogItem,
  }));

  React.useEffect(() => {
    if (isDirty) return;
    reset(defaultValues);
  }, [defaultValues, isDirty, reset]);

  React.useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const draftEditable =
    !readOnly && (enquiryStatus == null || isEnquiryDraftStatus(enquiryStatus));
  const salesExecutiveId = useWatch({ control, name: "salesExecutiveId" });

  const backupExecutiveOptions = React.useMemo(
    () =>
      executiveOptions.filter((option) => option.value !== salesExecutiveId),
    [executiveOptions, salesExecutiveId]
  );

  const watchedPartyValue = useWatch({ control, name: "partyValue" }) ?? "";
  const watchedPartyTypeLabel =
    useWatch({ control, name: "partyTypeLabel" }) ?? "";
  const watchedMobile = useWatch({ control, name: "mobile" }) ?? "";
  const watchedReferredBy = useWatch({ control, name: "referredBy" }) ?? "";
  const watchedSalesExecutiveId =
    useWatch({ control, name: "salesExecutiveId" }) ?? "";
  const watchedBackupExecutiveIds =
    useWatch({ control, name: "backupExecutiveIds" }) ?? [];
  const watchedIsPosSale = useWatch({ control, name: "isPosSale" }) ?? false;
  const watchedLines = useWatch({ control, name: "lines" });
  const showRequirementExtractColumns =
    enquiryLinesShowExtractColumns(watchedLines);
  const showRequirementCaptureSummary = showRequirementExtractColumns;
  const showRequirementRowActions = draftEditable;
  const requirementQtySummary = React.useMemo(
    () => summarizeEnquiryRequirementQty(watchedLines ?? []),
    [watchedLines]
  );
  return (
    <PageContainer className={cn("pb-10 md:pb-12", className)}>
      <ContentArea className="gap-6 pb-2">
        <form
          id={CREATE_ENQUIRY_FORM_ID}
          className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col gap-4",
            readOnly && DOCUMENT_REVIEW_FIELDSET_CLASS
          )}
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <Tabs
            value={activeTab}
            onValueChange={(value) => onTabChange?.(value as EnquiryDetailTab)}
            className="w-full min-w-0 gap-4"
          >
            <DocumentQuickLinksEdgePill links={quickLinks} />
            <div className="relative w-full min-w-0 pb-1">
              <div>
                <div className="-mx-1 min-w-0 [scrollbar-width:none] overflow-x-auto overscroll-x-contain px-1 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  <TabsList
                    variant="line"
                    className="w-max max-w-none gap-3 pr-2 sm:gap-4"
                  >
                    <TabsTrigger value="details" className="flex-none px-0">
                      Details
                    </TabsTrigger>
                    <TabsTrigger
                      value="requirements"
                      className="flex-none px-0"
                    >
                      Requirements
                    </TabsTrigger>
                    <TabsTrigger value="activity" className="flex-none px-0">
                      <span className="sm:hidden">Activity</span>
                      <span className="hidden sm:inline">
                        Activity Timeline
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="ledgers" className="flex-none px-0">
                      Ledgers
                    </TabsTrigger>
                  </TabsList>
                </div>
                {activeTab === "requirements" ? (
                  <div className="mt-4">
                    <EnquiryRequirementsKpiCards
                      summary={requirementQtySummary}
                      showCaptureKpis={showRequirementCaptureSummary}
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <TabsContent value="details" className="relative min-w-0">
              {draftEditable ? (
                <section className="grid min-w-0 gap-4 sm:grid-cols-2">
                  <FormField
                    label="Party Name"
                    htmlFor="enquiry-party"
                    required
                    error={errors.partyValue?.message}
                  >
                    <Controller
                      control={control}
                      name="partyValue"
                      render={({ field }) => (
                        <EnquiryPartySelect
                          value={field.value}
                          onValueChange={field.onChange}
                          options={partyOptions}
                          loading={partyOptionsLoading}
                          disabled={!draftEditable}
                          aria-invalid={Boolean(errors.partyValue)}
                          onPartyChange={(party) => {
                            setValue("mobile", party?.mobile ?? "", {
                              shouldDirty: true,
                            });
                            setValue("partyTypeLabel", party?.typeLabel ?? "", {
                              shouldDirty: true,
                            });
                          }}
                          onEditParty={onEditParty}
                          editDisabled={!draftEditable}
                          onNewLead={draftEditable ? onNewLead : undefined}
                        />
                      )}
                    />
                  </FormField>

                  <FormField label="Type" htmlFor="enquiry-type" required>
                    <Input
                      id="enquiry-type"
                      readOnly
                      className={cn(
                        "h-8",
                        readOnly ? "bg-transparent" : "bg-muted/40"
                      )}
                      placeholder="Auto-populated from Party"
                      {...register("partyTypeLabel")}
                    />
                  </FormField>

                  <FormField
                    label="Mobile Number"
                    htmlFor="enquiry-mobile"
                    required
                    error={errors.mobile?.message}
                  >
                    <Input
                      id="enquiry-mobile"
                      inputMode="numeric"
                      autoComplete="tel"
                      className="h-8"
                      placeholder="Auto-populated from party"
                      disabled={!draftEditable}
                      aria-invalid={Boolean(errors.mobile)}
                      {...register("mobile", {
                        onChange: (event) => {
                          event.target.value = sanitizeMobileDigitsInput(
                            event.target.value
                          );
                        },
                      })}
                    />
                  </FormField>

                  <FormField
                    label="Referred by"
                    htmlFor="enquiry-referred-by"
                    error={errors.referredBy?.message}
                  >
                    <Input
                      id="enquiry-referred-by"
                      className="h-8"
                      placeholder="Name or source of referral"
                      disabled={!draftEditable}
                      aria-invalid={Boolean(errors.referredBy)}
                      {...register("referredBy")}
                    />
                  </FormField>

                  <FormField
                    label="Sales Executive"
                    htmlFor="enquiry-sales-exec"
                    required
                    error={errors.salesExecutiveId?.message}
                  >
                    <Controller
                      control={control}
                      name="salesExecutiveId"
                      render={({ field }) => (
                        <SearchableSelect
                          value={field.value}
                          onValueChange={(next) => {
                            field.onChange(next);
                            const backups = getValues("backupExecutiveIds");
                            if (next && backups.includes(next)) {
                              setValue(
                                "backupExecutiveIds",
                                backups.filter((id) => id !== next),
                                { shouldDirty: true }
                              );
                            }
                          }}
                          disabled={!draftEditable}
                          placeholder={
                            executivesLoading ? "Loading…" : "Select executive"
                          }
                          searchPlaceholder="Search users…"
                          options={executiveOptions}
                          aria-invalid={Boolean(errors.salesExecutiveId)}
                        />
                      )}
                    />
                  </FormField>

                  <FormField
                    label="Backup Executive"
                    htmlFor="enquiry-backup-exec"
                  >
                    <Controller
                      control={control}
                      name="backupExecutiveIds"
                      render={({ field }) => (
                        <SearchableMultiSelect
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={!draftEditable}
                          placeholder={
                            executivesLoading
                              ? "Loading…"
                              : "Select backup executives"
                          }
                          searchPlaceholder="Search users…"
                          options={backupExecutiveOptions}
                          aria-invalid={Boolean(errors.backupExecutiveIds)}
                        />
                      )}
                    />
                  </FormField>

                  <Controller
                    control={control}
                    name="isPosSale"
                    render={({ field }) => (
                      <ReferencePosSaleField
                        id="enquiry-is-pos-sale"
                        checked={field.value ?? false}
                        disabled={!draftEditable}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </section>
              ) : (
                <EnquiryDetailsReadonlyFields
                  enquiry={enquiryDetail}
                  partyOptions={partyOptions}
                  partyValue={watchedPartyValue}
                  partyTypeLabel={watchedPartyTypeLabel}
                  mobile={watchedMobile}
                  referredBy={watchedReferredBy}
                  salesExecutiveId={watchedSalesExecutiveId}
                  backupExecutiveIds={watchedBackupExecutiveIds}
                  isPosSale={watchedIsPosSale}
                  executiveOptions={executiveOptions}
                />
              )}
            </TabsContent>

            <TabsContent
              value="requirements"
              className="w-full min-w-0 pb-6 md:pb-8"
            >
              <section className="flex w-full flex-col gap-6">
                <div className={ENQUIRY_REQ_WORKSPACE_CLASS}>
                  <EnquiryMediaPreview
                    layout="aside"
                    className={cn(
                      "w-full min-w-0 self-start",
                      ENQUIRY_MEDIA_PREVIEW_STICKY_CLASS
                    )}
                    mediaFiles={requirementMediaFiles}
                    pendingFileName={requirementsPendingPreviewName}
                    headerActions={
                      draftEditable ? (
                        <EnquiryRequirementsAttachToolbar
                          inline
                          showCaption={false}
                          showAttachedFileName={false}
                          disabled={!draftEditable}
                          pending={requirementsUploadPending}
                          onBeforeOpen={onBeforeRequirementsUpload}
                          onFileSelected={onRequirementsFileSelected}
                        />
                      ) : undefined
                    }
                  />

                  <div className={ENQUIRY_REQ_TABLE_COLUMN_CLASS}>
                    <EnquiryExtractionStatusBanner
                      extractions={extractions}
                      retryingId={retryingExtractionId}
                      onRetry={draftEditable ? onRetryExtraction : undefined}
                    />
                    {errors.lines?.message ? (
                      <p
                        className="text-destructive text-sm"
                        role="alert"
                        data-form-error-for="lines"
                      >
                        {errors.lines.message}
                      </p>
                    ) : null}
                    <div
                      className={cn(
                        ENQUIRY_REQ_TABLE_SHELL_CLASS,
                        "w-full min-w-0"
                      )}
                    >
                      <Table
                        className={cn(
                          ERP_DATA_TABLE_CLASS,
                          ENQUIRY_REQ_TABLE_HEADER_ALIGN_CLASS,
                          "max-w-none",
                          showRequirementExtractColumns
                            ? showRequirementRowActions
                              ? ENQUIRY_REQ_TABLE_EXTRACT_EDIT_CLASS
                              : ENQUIRY_REQ_TABLE_EXTRACT_VIEW_WIDE_CLASS
                            : showRequirementRowActions
                              ? ENQUIRY_REQ_TABLE_MIN_WIDTH_MANUAL_CLASS
                              : ENQUIRY_REQ_TABLE_EXTRACT_VIEW_COMPACT_CLASS,
                          "max-sm:[&_td]:px-1 max-sm:[&_th]:px-1 max-sm:[&_th]:text-xs"
                        )}
                        aria-label="Enquiry requirement lines"
                      >
                        {showRequirementExtractColumns ? (
                          <colgroup className="max-md:hidden">
                            <col className="w-12" />
                            <col className="w-[20%]" />
                            <col className="w-[4.5rem]" />
                            <col className="w-[7.5rem]" />
                            <col />
                            <col className="w-[4.5rem]" />
                            {showRequirementRowActions ? (
                              <col className="w-[5.5rem]" />
                            ) : null}
                          </colgroup>
                        ) : (
                          <colgroup className="max-md:hidden">
                            <col className="w-12" />
                            <col />
                            <col className="w-[4.5rem]" />
                            {showRequirementRowActions ? (
                              <col className="w-[5.5rem]" />
                            ) : null}
                          </colgroup>
                        )}
                        <TableHeader>
                          <TableRow>
                            <TableHead
                              className={cn(
                                ENQUIRY_REQ_TABLE_HEAD_CLASS,
                                ENQUIRY_REQ_LINE_COL.serial
                              )}
                              aria-label="Line number"
                            />
                            {showRequirementExtractColumns ? (
                              <TableHead
                                className={cn(
                                  ENQUIRY_REQ_TABLE_HEAD_CLASS,
                                  ENQUIRY_REQ_LINE_COL.extractedName,
                                  "text-left"
                                )}
                              >
                                Ext Item
                              </TableHead>
                            ) : null}
                            {showRequirementExtractColumns ? (
                              <TableHead
                                className={cn(
                                  ENQUIRY_REQ_TABLE_HEAD_CLASS,
                                  ENQUIRY_REQ_LINE_COL.extractedQty
                                )}
                              >
                                Ext Qty
                              </TableHead>
                            ) : null}
                            {showRequirementExtractColumns ? (
                              <TableHead
                                className={cn(
                                  ENQUIRY_REQ_TABLE_HEAD_CLASS,
                                  ENQUIRY_REQ_LINE_COL.match
                                )}
                              >
                                Status
                              </TableHead>
                            ) : null}
                            <TableHead
                              className={cn(
                                ENQUIRY_REQ_TABLE_HEAD_CLASS,
                                showRequirementRowActions
                                  ? ENQUIRY_REQ_LINE_COL.item
                                  : "min-w-0 text-left"
                              )}
                            >
                              <EnquiryLineItemColumnHeader
                                reserveEditSlot={
                                  showRequirementRowActions &&
                                  Boolean(onEditLineItem)
                                }
                              />
                            </TableHead>
                            <TableHead
                              className={cn(
                                ENQUIRY_REQ_TABLE_HEAD_CLASS,
                                ENQUIRY_REQ_LINE_COL.qty
                              )}
                            >
                              Qty
                            </TableHead>
                            {showRequirementRowActions ? (
                              <TableHead
                                className={cn(
                                  ENQUIRY_REQ_LINE_COL.actions,
                                  ENQUIRY_REQ_TABLE_HEAD_CLASS
                                )}
                                aria-label="Row actions"
                              />
                            ) : null}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fields.map((field, index) => {
                            const lineValues = watchedLines?.[index];
                            const {
                              extractedName,
                              extractedSku,
                              extractedQty,
                              lineMatchStatus,
                              isUnmatched,
                              catalogKey,
                            } = viewEnquiryRequirementLine(lineValues);
                            const mappedItemLabel =
                              resolveEnquiryCatalogItemLabel(
                                catalogKey,
                                itemComboboxGroups
                              );

                            return (
                              <TableRow key={field.id}>
                                <TableCell
                                  className={cn(
                                    ENQUIRY_REQ_LINE_CELL_CLASS,
                                    ENQUIRY_REQ_LINE_COL.serial,
                                    "text-muted-foreground text-xs tabular-nums"
                                  )}
                                >
                                  {index + 1}
                                </TableCell>
                                {showRequirementExtractColumns ? (
                                  <TableCell
                                    className={cn(
                                      ENQUIRY_REQ_LINE_CELL_CLASS,
                                      ENQUIRY_REQ_LINE_COL.extractedName,
                                      "text-left"
                                    )}
                                  >
                                    {extractedName ? (
                                      <div className="flex max-w-full min-w-0 flex-col items-start gap-0.5 text-left">
                                        <RemarksText
                                          remarks={extractedName}
                                          className="text-left text-sm"
                                          maxWidthClass="max-w-full"
                                        />
                                        {extractedSku ? (
                                          <RemarksText
                                            remarks={`SKU: ${extractedSku}`}
                                            className="text-muted-foreground text-left text-xs"
                                            maxWidthClass="max-w-full"
                                          />
                                        ) : null}
                                      </div>
                                    ) : (
                                      <span className="text-muted-foreground text-sm">
                                        —
                                      </span>
                                    )}
                                  </TableCell>
                                ) : null}
                                {showRequirementExtractColumns ? (
                                  <TableCell
                                    className={cn(
                                      ENQUIRY_REQ_LINE_CELL_CLASS,
                                      ENQUIRY_REQ_LINE_COL.extractedQty
                                    )}
                                  >
                                    {extractedQty ? (
                                      <span className="text-sm font-medium tabular-nums">
                                        {formatInventoryQtyForDisplay(
                                          extractedQty
                                        )}
                                      </span>
                                    ) : (
                                      <span className="text-muted-foreground text-sm">
                                        —
                                      </span>
                                    )}
                                  </TableCell>
                                ) : null}
                                {showRequirementExtractColumns ? (
                                  <TableCell
                                    className={cn(
                                      ENQUIRY_REQ_LINE_CELL_CLASS,
                                      ENQUIRY_REQ_LINE_COL.match,
                                      "overflow-hidden"
                                    )}
                                  >
                                    {lineMatchStatus ? (
                                      <div className="flex justify-center">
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
                                      </div>
                                    ) : (
                                      <span className="text-muted-foreground text-sm">
                                        —
                                      </span>
                                    )}
                                  </TableCell>
                                ) : null}
                                <TableCell
                                  className={cn(
                                    ENQUIRY_REQ_LINE_CELL_CLASS,
                                    showRequirementRowActions
                                      ? ENQUIRY_REQ_LINE_COL.item
                                      : "min-w-0 text-left",
                                    "overflow-hidden"
                                  )}
                                >
                                  <div
                                    className={cn(
                                      "w-full max-w-full min-w-0",
                                      showRequirementRowActions && "mx-auto"
                                    )}
                                  >
                                    {showRequirementRowActions ? (
                                      <Controller
                                        control={control}
                                        name={`lines.${index}.catalogItemKey`}
                                        render={({ field: itemField }) => (
                                          <EnquiryLineItemSelect
                                            value={itemField.value ?? ""}
                                            onValueChange={itemField.onChange}
                                            groups={filterDocumentLineItemGroups(
                                              itemComboboxGroups,
                                              takenDocumentLineItemIds(
                                                [],
                                                (watchedLines ?? []).map(
                                                  (line) =>
                                                    line.catalogItemKey ?? ""
                                                ),
                                                itemField.value ?? ""
                                              ),
                                              itemField.value ?? ""
                                            )}
                                            loading={itemsCatalogLoading}
                                            disabled={!draftEditable}
                                            editDisabled={!draftEditable}
                                            placeholderWhenUnmatched={
                                              isUnmatched
                                                ? "Map to item master…"
                                                : undefined
                                            }
                                            onCreateMock={
                                              onCreateMock
                                                ? () => onCreateMock(index)
                                                : undefined
                                            }
                                            onEditLineItem={
                                              onEditLineItem
                                                ? () => onEditLineItem(index)
                                                : undefined
                                            }
                                          />
                                        )}
                                      />
                                    ) : mappedItemLabel ? (
                                      <RemarksText
                                        remarks={mappedItemLabel}
                                        className="text-sm"
                                        maxWidthClass="max-w-full"
                                      />
                                    ) : (
                                      <span className="text-muted-foreground text-sm">
                                        {isUnmatched ? "Not mapped" : "—"}
                                      </span>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell
                                  className={cn(
                                    ENQUIRY_REQ_LINE_CELL_CLASS,
                                    ENQUIRY_REQ_LINE_COL.qty
                                  )}
                                >
                                  {showRequirementRowActions ? (
                                    <Input
                                      inputMode="decimal"
                                      autoComplete="off"
                                      className="mx-auto h-8 w-full max-w-[4.5rem] min-w-0 text-center tabular-nums"
                                      aria-label="Quantity"
                                      aria-invalid={Boolean(
                                        errors.lines?.[index]?.qty
                                      )}
                                      {...register(`lines.${index}.qty`, {
                                        onChange: (event) => {
                                          event.target.value =
                                            sanitizeEnquiryLineQtyInput(
                                              event.target.value
                                            );
                                        },
                                        onBlur: (event) => {
                                          event.target.value =
                                            formatInventoryQtyForFormInput(
                                              event.target.value
                                            );
                                        },
                                      })}
                                    />
                                  ) : (
                                    <span className="text-sm font-medium tabular-nums">
                                      {lineValues?.qty?.trim()
                                        ? formatInventoryQtyForDisplay(
                                            lineValues.qty
                                          )
                                        : "—"}
                                    </span>
                                  )}
                                </TableCell>
                                {showRequirementRowActions ? (
                                  <TableCell
                                    className={cn(
                                      ENQUIRY_REQ_LINE_CELL_CLASS,
                                      ENQUIRY_REQ_LINE_COL.actions
                                    )}
                                  >
                                    <div className="flex justify-center gap-0.5">
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label="Remove line"
                                        disabled={fields.length <= 1}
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
                                          onClick={() =>
                                            append(createEmptyEnquiryLine())
                                          }
                                        >
                                          <Plus className="size-4" />
                                        </Button>
                                      ) : null}
                                    </div>
                                  </TableCell>
                                ) : null}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              </section>
            </TabsContent>

            <TabsContent value="activity" className="relative min-w-0">
              <section className="min-w-0">
                <DocumentActivityTimelineTab
                  referenceId={activityReferenceId}
                  documentNumber={activityDocumentNumber}
                  stageLabel={activityStageLabel}
                  documentKind="enquiry"
                  enabled={activityQueriesEnabled}
                  focusActivityId={activityFocusId}
                  onFocusActivityHandled={onActivityFocusHandled}
                />
              </section>
            </TabsContent>

            <TabsContent value="ledgers" className="relative min-w-0">
              <section className="min-w-0">{ledgersContent}</section>
            </TabsContent>
          </Tabs>
          <div className="min-h-10 shrink-0 md:min-h-12" aria-hidden />
        </form>
      </ContentArea>
    </PageContainer>
  );
});
