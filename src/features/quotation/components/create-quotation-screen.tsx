"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CornerDownRight, Plus, X } from "lucide-react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
} from "react-hook-form";

import {
  ItemCombobox,
  type ItemComboboxGroup,
} from "@/components/erp/item-combobox";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { DocumentQuickLinksEdgePill } from "@/components/shared/document-quick-links-edge-pill";
import type { DocumentQuickLink } from "@/components/shared/document-quick-links-rail";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QuotationSplitNameSelect } from "@/features/quotation/components/quotation-split-name-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { QuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  quotationDefaultUnitPriceForCatalogKey,
  quotationLineAmountForDisplay,
  quotationStockOnHandForCatalogKey,
} from "@/features/quotation/model/quotation-catalog-hints";
import { buildQuotationSplitPreviews } from "@/features/quotation/model/quotation-split-preview";
import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import {
  resolveQuotationCatalogItemLabel,
  resolveQuotationCatalogItemUom,
} from "@/features/quotation/lib/quotation-item-combobox";
import {
  CREATE_QUOTATION_FORM_ID,
  createEmptyQuotationLine,
  createEmptyQuotationSplitLine,
  QUOTATION_FORM_DEFAULTS,
  quotationSaveFormSchema,
  sanitizeQuotationLinePriceInput,
  sanitizeQuotationLineQtyInput,
  type QuotationFormValues,
} from "@/features/quotation/model/quotation-form.schema";
import { DOCUMENT_REVIEW_FIELDSET_CLASS } from "@/lib/document-review-styles";
import { erpFixedLineTableClass } from "@/lib/mobile-layout";
import {
  ERP_DATA_TABLE_CLASS,
  ERP_TABLE_ITEM_DETAILS_HEAD_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type CreateQuotationScreenProps = {
  className?: string;
  initialValues?: QuotationFormValues;
  itemComboboxGroups: ItemComboboxGroup[];
  catalogHints: QuotationCatalogHints;
  catalogLoading?: boolean;
  quickLinks?: DocumentQuickLink[];
  readOnly?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
};

export type CreateQuotationScreenHandle = {
  submitSave: () => Promise<QuotationFormValues | null>;
  getValues: () => QuotationFormValues;
  resetForm: (values: QuotationFormValues) => void;
};

const QUOTATION_LINE_TABLE_CLASS = cn(
  ERP_DATA_TABLE_CLASS,
  erpFixedLineTableClass(52)
);

export const CreateQuotationScreen = React.forwardRef<
  CreateQuotationScreenHandle,
  CreateQuotationScreenProps
>(function CreateQuotationScreen(
  {
    className,
    initialValues,
    itemComboboxGroups,
    catalogHints,
    catalogLoading = false,
    quickLinks = [],
    readOnly = false,
    onDirtyChange,
  },
  ref
) {
  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationSaveFormSchema),
    defaultValues: initialValues ?? {
      ...QUOTATION_FORM_DEFAULTS,
      lines: [createEmptyQuotationLine()],
    },
    mode: "onSubmit",
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState,
  } = form;

  React.useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  React.useEffect(() => {
    onDirtyChange?.(formState.isDirty);
  }, [formState.isDirty, onDirtyChange]);

  const linesFieldArray = useFieldArray({ control, name: "lines" });
  const enableSplit = useWatch({ control, name: "enableSplit" }) === true;

  const appendSplitRow = React.useCallback(
    (lineIndex: number) => {
      const splits = getValues(`lines.${lineIndex}.splits`) ?? [];
      setValue(
        `lines.${lineIndex}.splits`,
        [...splits, createEmptyQuotationSplitLine()],
        { shouldDirty: true }
      );
    },
    [getValues, setValue]
  );

  const removeSplitRow = React.useCallback(
    (lineIndex: number, splitIndex: number) => {
      const splits = getValues(`lines.${lineIndex}.splits`) ?? [];
      setValue(
        `lines.${lineIndex}.splits`,
        splits.filter((_, index) => index !== splitIndex),
        { shouldDirty: true }
      );
    },
    [getValues, setValue]
  );

  const applyCatalogKeyToLine = React.useCallback(
    (lineIndex: number, catalogKey: string) => {
      setValue(`lines.${lineIndex}.catalogItemKey`, catalogKey, {
        shouldDirty: true,
      });

      const uom = resolveQuotationCatalogItemUom(
        catalogKey,
        itemComboboxGroups
      );
      setValue(`lines.${lineIndex}.uom`, uom ?? "", { shouldDirty: true });
      setValue(`lines.${lineIndex}.lineTotal`, "", { shouldDirty: false });

      const parsed = parseCatalogItemKey(catalogKey);
      if (!parsed || parsed.kind !== "item") {
        setValue(`lines.${lineIndex}.unitPrice`, "", { shouldDirty: true });
        setValue(`lines.${lineIndex}.stockOnHand`, "", { shouldDirty: true });
        return;
      }

      const defaultPrice = quotationDefaultUnitPriceForCatalogKey(
        catalogKey,
        catalogHints
      );
      const currentPrice = getValues(`lines.${lineIndex}.unitPrice`)?.trim();
      if (defaultPrice && !currentPrice) {
        setValue(`lines.${lineIndex}.unitPrice`, defaultPrice, {
          shouldDirty: true,
        });
      }

      const stock = quotationStockOnHandForCatalogKey(catalogKey, catalogHints);
      setValue(`lines.${lineIndex}.stockOnHand`, stock ?? "", {
        shouldDirty: true,
      });
    },
    [catalogHints, getValues, itemComboboxGroups, setValue]
  );

  React.useImperativeHandle(ref, () => ({
    async submitSave() {
      return new Promise<QuotationFormValues | null>((resolve) => {
        handleSubmit(
          (values) => resolve(values),
          () => resolve(null)
        )();
      });
    },
    getValues: () => getValues(),
    resetForm: (values) => reset(values),
  }));

  return (
    <PageContainer className={cn("pb-10 md:pb-12", className)}>
      <ContentArea className="relative gap-6 pb-2">
        <DocumentQuickLinksEdgePill links={quickLinks} />

        <form
          id={CREATE_QUOTATION_FORM_ID}
          className="flex min-w-0 flex-col gap-6"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <fieldset
            disabled={readOnly}
            className={cn(
              "flex flex-col gap-4",
              DOCUMENT_REVIEW_FIELDSET_CLASS
            )}
          >
            <div className="flex flex-wrap items-center gap-3">
              <Controller
                control={control}
                name="enableSplit"
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="quotation-enable-split"
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                    />
                    <Label htmlFor="quotation-enable-split">Enable Split</Label>
                  </div>
                )}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  linesFieldArray.append(createEmptyQuotationLine())
                }
              >
                <Plus className="size-3.5" aria-hidden />
                Add line
              </Button>
            </div>

            <div
              className={cn(
                GLASS_TABLE_SHELL_CLASS,
                "w-full max-w-full overflow-x-auto overscroll-x-contain"
              )}
            >
              <Table className={QUOTATION_LINE_TABLE_CLASS}>
                <TableHeader>
                  <TableRow>
                    <TableHead className={ERP_TABLE_ITEM_DETAILS_HEAD_CLASS}>
                      Item
                    </TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead>UOM</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                    {enableSplit ? (
                      <>
                        <TableHead>Remarks</TableHead>
                        <TableHead className="text-right">Split Qty</TableHead>
                      </>
                    ) : null}
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {linesFieldArray.fields.map((field, lineIndex) => (
                    <QuotationLineRows
                      key={field.id}
                      lineIndex={lineIndex}
                      control={control}
                      itemComboboxGroups={itemComboboxGroups}
                      catalogLoading={catalogLoading}
                      enableSplit={enableSplit}
                      onCatalogItemChange={applyCatalogKeyToLine}
                      onAppendSplitRow={appendSplitRow}
                      onRemoveSplitRow={removeSplitRow}
                      onRemoveLine={() => linesFieldArray.remove(lineIndex)}
                      canRemove={linesFieldArray.fields.length > 1}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>

            <QuotationSplitPreviewGrid
              control={control}
              enableSplit={enableSplit}
              itemComboboxGroups={itemComboboxGroups}
            />

            <FormField label="Terms &amp; Conditions" htmlFor="quotation-terms">
              <Textarea
                id="quotation-terms"
                rows={4}
                placeholder="Enter payment terms, delivery timeline, warranty, or validity…"
                {...register("termsAndConditions")}
              />
            </FormField>
          </fieldset>
        </form>
      </ContentArea>
    </PageContainer>
  );
});

function QuotationSplitPreviewGrid({
  control,
  enableSplit,
  itemComboboxGroups,
}: {
  control: Control<QuotationFormValues>;
  enableSplit: boolean;
  itemComboboxGroups: ItemComboboxGroup[];
}) {
  const lines = useWatch({ control, name: "lines" });
  const termsAndConditions = useWatch({ control, name: "termsAndConditions" });
  const reason = useWatch({ control, name: "reason" });

  const previews = React.useMemo(() => {
    if (!enableSplit) {
      return { combined: [], bySplit: [] };
    }
    return buildQuotationSplitPreviews(
      {
        enableSplit: true,
        lines: lines ?? [],
        termsAndConditions: termsAndConditions ?? "",
        reason: reason ?? "",
      },
      (key) => resolveQuotationCatalogItemLabel(key, itemComboboxGroups),
      (key) => resolveQuotationCatalogItemUom(key, itemComboboxGroups)
    );
  }, [enableSplit, itemComboboxGroups, lines, reason, termsAndConditions]);

  if (!enableSplit || previews.bySplit.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
      <SplitPreviewCard title="Combined" lines={previews.combined} />
      {previews.bySplit.map((group) => (
        <SplitPreviewCard
          key={group.splitKey}
          title={group.splitKey}
          lines={group.lines.map((line) => ({
            itemLabel: line.itemLabel,
            qty: line.splitQty,
            uom: line.uom,
          }))}
        />
      ))}
    </div>
  );
}

function SplitPreviewCard({
  title,
  lines,
}: {
  title: string;
  lines: { itemLabel: string; qty: string; uom: string | null }[];
}) {
  return (
    <section className="border-border/60 bg-card/40 rounded-lg border p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {lines.map((line, index) => (
          <li
            key={`${line.itemLabel}-${index}`}
            className="flex justify-between gap-2"
          >
            <span className="truncate">{line.itemLabel}</span>
            <span className="text-muted-foreground shrink-0 tabular-nums">
              {line.qty}
              {line.uom ? ` ${line.uom}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const QuotationLineRows = React.memo(function QuotationLineRows({
  lineIndex,
  control,
  itemComboboxGroups,
  catalogLoading,
  enableSplit,
  onCatalogItemChange,
  onAppendSplitRow,
  onRemoveSplitRow,
  onRemoveLine,
  canRemove,
}: {
  lineIndex: number;
  control: Control<QuotationFormValues>;
  itemComboboxGroups: ItemComboboxGroup[];
  catalogLoading: boolean;
  enableSplit: boolean;
  onCatalogItemChange: (lineIndex: number, catalogKey: string) => void;
  onAppendSplitRow: (lineIndex: number) => void;
  onRemoveSplitRow: (lineIndex: number, splitIndex: number) => void;
  onRemoveLine: () => void;
  canRemove: boolean;
}) {
  const line = useWatch({ control, name: `lines.${lineIndex}` });
  const splits = line?.splits ?? [];

  const stockOnHand = line?.stockOnHand?.trim() ?? "";
  const hasStockHint = stockOnHand !== "";
  const available = hasStockHint ? stockOnHand : "—";

  const amountDisplay = quotationLineAmountForDisplay(
    line?.qty ?? "",
    line?.unitPrice ?? "",
    line?.lineTotal,
    line?.maintainStock === false
  );

  return (
    <>
      <TableRow>
        <TableCell className="min-w-[14rem]">
          <Controller
            control={control}
            name={`lines.${lineIndex}.catalogItemKey`}
            render={({ field }) => (
              <ItemCombobox
                value={field.value ?? ""}
                onValueChange={(next) => {
                  field.onChange(next);
                  onCatalogItemChange(lineIndex, next);
                }}
                groups={itemComboboxGroups}
                placeholder={catalogLoading ? "Loading items…" : "Select item"}
                disabled={catalogLoading}
              />
            )}
          />
        </TableCell>
        <TableCell>
          <Controller
            control={control}
            name={`lines.${lineIndex}.qty`}
            render={({ field }) => (
              <Input
                className="text-right tabular-nums"
                value={field.value}
                onChange={(event) =>
                  field.onChange(
                    sanitizeQuotationLineQtyInput(event.target.value)
                  )
                }
              />
            )}
          />
        </TableCell>
        <TableCell className="text-muted-foreground text-sm">
          {line?.uom ??
            resolveQuotationCatalogItemUom(
              line?.catalogItemKey ?? "",
              itemComboboxGroups
            ) ??
            "—"}
        </TableCell>
        <TableCell>
          <Controller
            control={control}
            name={`lines.${lineIndex}.unitPrice`}
            render={({ field }) => (
              <Input
                className="text-right tabular-nums"
                value={field.value}
                inputMode="decimal"
                onChange={(event) =>
                  field.onChange(
                    sanitizeQuotationLinePriceInput(event.target.value)
                  )
                }
              />
            )}
          />
        </TableCell>
        <TableCell className="text-right tabular-nums">
          {amountDisplay}
        </TableCell>
        <TableCell className="text-right text-emerald-600 tabular-nums dark:text-emerald-400">
          {available}
        </TableCell>
        {enableSplit ? (
          <>
            <TableCell />
            <TableCell />
          </>
        ) : null}
        <TableCell>
          <div className="flex justify-end gap-1">
            {enableSplit ? (
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label="Add split row"
                onClick={() => onAppendSplitRow(lineIndex)}
              >
                <CornerDownRight className="size-3.5" aria-hidden />
              </Button>
            ) : null}
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              disabled={!canRemove}
              aria-label="Remove line"
              onClick={onRemoveLine}
            >
              <X className="size-3.5" aria-hidden />
            </Button>
          </div>
        </TableCell>
      </TableRow>

      {enableSplit
        ? splits.map((splitField, splitIndex) => (
            <TableRow key={splitField.clientKey} className="bg-muted/20">
              <TableCell
                colSpan={6}
                className="text-muted-foreground text-left"
              >
                <CornerDownRight className="size-3.5 shrink-0" aria-hidden />
                <span className="sr-only">Split line</span>
              </TableCell>
              <TableCell className="w-full min-w-[10rem]">
                <Controller
                  control={control}
                  name={`lines.${lineIndex}.splits.${splitIndex}.splitKey`}
                  render={({ field }) => (
                    <QuotationSplitNameSelect
                      value={field.value}
                      excludedValues={splits
                        .filter((_, index) => index !== splitIndex)
                        .map((split) => split.splitKey)}
                      onValueChange={field.onChange}
                    />
                  )}
                />
              </TableCell>
              <TableCell className="w-full text-right">
                <Controller
                  control={control}
                  name={`lines.${lineIndex}.splits.${splitIndex}.splitQty`}
                  render={({ field }) => (
                    <Input
                      className="ml-auto w-full min-w-16 text-right tabular-nums"
                      value={field.value}
                      onChange={(event) =>
                        field.onChange(
                          sanitizeQuotationLineQtyInput(event.target.value)
                        )
                      }
                    />
                  )}
                />
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Remove split"
                  onClick={() => onRemoveSplitRow(lineIndex, splitIndex)}
                >
                  <X className="size-3.5" aria-hidden />
                </Button>
              </TableCell>
            </TableRow>
          ))
        : null}
    </>
  );
});
