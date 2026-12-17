"use client";

import * as React from "react";
import { CopyPlus, CornerDownRight, Plus, X } from "lucide-react";

import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import {
  QuotationLineItemColumnHeader,
  QuotationLineItemSelect,
} from "@/features/quotation/components/quotation-line-item-select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  QuotationAccessoryAvailableStockPopover,
  QuotationAvailableStockPopover,
  QuotationAvailableStockTotal,
  quotationAvailableStockTotalDisplay,
} from "@/features/quotation/components/quotation-available-stock-popover";
import {
  quotationAccessoryAvailablePillDisplay,
  quotationAccessoryStockSections,
} from "@/features/quotation/model/quotation-accessory-stock-display";
import { QuotationLineAccessoriesSelect } from "@/features/quotation/components/quotation-line-accessories-select";
import { QuotationSplitNameSelect } from "@/features/quotation/components/quotation-split-name-select";
import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { resolveQuotationCatalogItemUom } from "@/features/quotation/lib/quotation-item-combobox";
import type { QuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  quotationLineAmountForDisplay,
  quotationResolvedGstRateForCatalogKey,
  quotationStockBreakdownForCatalogKey,
} from "@/features/quotation/model/quotation-catalog-hints";
import {
  quotationLineGstBreakdownForDisplay,
  quotationUiRowIdsMissingGstRate,
} from "@/features/quotation/model/quotation-gst-breakdown-display";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { QuotationSplitPreviewStack } from "@/features/quotation/components/quotation-split-preview-stack";
import { buildQuotationSplitPreviewTablesFromUiRows } from "@/features/quotation/model/quotation-split-preview";
import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";
import {
  createEmptyQuotationUiRow,
  quotationLineSplitBalanceForDisplay,
  applyQuotationCatalogKeyToUiRow,
  quotationUiRowIsLastInSplitGroup,
  quotationUiRowIsLastTableRow,
  quotationUiRowShowsAccessoryTagger,
  quotationUiRowParentLineIndex,
  quotationUiRowIsSplitContinuation,
  type QuotationLineSplitBalanceDisplay,
  type QuotationUiRow,
} from "@/features/quotation/model/quotation-ui-rows";
import {
  sanitizeQuotationLinePriceInput,
  sanitizeQuotationLineQtyInput,
} from "@/features/quotation/model/quotation-form.schema";
import { resolveQuotationCatalogItemLabel } from "@/features/quotation/lib/quotation-item-combobox";
import {
  erpFixedLineTableClass,
  MOBILE_ERP_LINE_COL_CLASS,
  MOBILE_ERP_LIST_TABLE_CLASS,
} from "@/lib/mobile-layout";
import {
  ERP_TABLE_ACTIONS_HEAD_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  statusBadgeClass,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const QUOTATION_LINE_TABLE_HEAD_CLASS = cn(
  "h-auto min-h-8 py-2 align-middle text-xs font-medium leading-tight md:text-sm"
);
const QUOTATION_LINE_CELL_CLASS = "py-2 align-middle text-sm";
const QUOTATION_LINE_HEAD = cn(
  QUOTATION_LINE_TABLE_HEAD_CLASS,
  "!text-center"
);
const QUOTATION_LINE_HEAD_ITEM = cn(
  QUOTATION_LINE_TABLE_HEAD_CLASS,
  "!text-left"
);
const QUOTATION_LINE_CELL_LEFT = cn(QUOTATION_LINE_CELL_CLASS, "!text-left");
const QUOTATION_LINE_CELL_CENTER = cn(QUOTATION_LINE_CELL_CLASS, "!text-center");
const QUOTATION_LINE_INPUT_CLASS =
  "h-8 w-full min-w-0 text-inherit text-sm tabular-nums";
const QUOTATION_LINE_COMBOBOX_CLASS = "h-8 text-sm [&_input]:text-sm";
const QUOTATION_LINE_CELL_SPLIT_QTY = QUOTATION_LINE_CELL_CENTER;
const QUOTATION_SPLIT_QTY_FIELD_CLASS = "w-[4.5rem] text-center";

const QUOTATION_LINE_NUM_COL = cn(
  "w-[4.5rem] min-w-[4.5rem] whitespace-nowrap",
  MOBILE_ERP_LINE_COL_CLASS
);

const QUOTATION_LINE_COL = {
  item: cn("min-w-[14rem] w-[24%] text-left", MOBILE_ERP_LINE_COL_CLASS),
  qty: QUOTATION_LINE_NUM_COL,
  price: cn("w-[6rem] min-w-[6rem]", MOBILE_ERP_LINE_COL_CLASS),
  amount: cn("w-[5.5rem] min-w-[5.5rem]", MOBILE_ERP_LINE_COL_CLASS),
  available: cn("w-[5rem] min-w-[5rem]", MOBILE_ERP_LINE_COL_CLASS),
  gstRate: cn("w-[4.5rem] min-w-[4.5rem]", MOBILE_ERP_LINE_COL_CLASS),
  gstValue: cn("w-[5.5rem] min-w-[5.5rem]", MOBILE_ERP_LINE_COL_CLASS),
  remarksSplit: cn("min-w-[10rem] w-[14%]", MOBILE_ERP_LINE_COL_CLASS),
  splitQty: cn("w-[5.5rem] min-w-[5.5rem]", MOBILE_ERP_LINE_COL_CLASS),
  actions: cn(ERP_TABLE_ACTIONS_HEAD_CLASS, "w-[7rem] min-w-[7rem]"),
};

const LINE_TABLE_CLASS = cn(
  "w-full",
  MOBILE_ERP_LIST_TABLE_CLASS,
  erpFixedLineTableClass(52),
  "[&_[data-slot=table-head]:not(:first-child)]:!text-center [&_[data-slot=table-head]:first-child]:!text-left [&_[data-slot=table-cell]:first-child]:!text-left [&_[data-slot=table-cell]:not(:first-child)]:!text-center"
);

function QuotationLineColGroup({
  enableGstBreakdown,
  enableSplit,
}: {
  enableGstBreakdown: boolean;
  enableSplit: boolean;
}) {
  return (
    <colgroup className="max-md:hidden">
      <col />
      <col className="w-[4.5rem]" />
      <col className="w-[6rem]" />
      <col className="w-[5.5rem]" />
      <col className="w-[5rem]" />
      {enableGstBreakdown ? (
        <>
          <col className="w-[4.5rem]" />
          <col className="w-[5.5rem]" />
        </>
      ) : null}
      {enableSplit ? (
        <>
          <col className="w-[12rem]" />
          <col className="w-[5.5rem]" />
        </>
      ) : (
        <col className="w-[12rem]" />
      )}
      <col className="w-[7rem]" />
    </colgroup>
  );
}

export type QuotationItemsEditorProps = {
  className?: string;
  rows: QuotationUiRow[];
  onRowsChange: React.Dispatch<React.SetStateAction<QuotationUiRow[]>>;
  enableSplit: boolean;
  onEnableSplitChange: (enabled: boolean) => void;
  enableGstBreakdown: boolean;
  terms: string;
  onTermsChange: (terms: string) => void;
  itemComboboxGroups: ItemComboboxGroup[];
  catalogHints: QuotationCatalogHints;
  accessoryOptionGroups: ItemComboboxGroup[];
  catalogLoading?: boolean;
  catalogTempItems?: readonly TempItem[];
  readOnly?: boolean;
  highlightMockLineItemRowIds?: ReadonlySet<string>;
  highlightMockAccessoryRowIds?: ReadonlySet<string>;
  onCreateMock?: (
    rowId: string,
    intent?: "lineItem" | "serviceTag"
  ) => void;
  onEditLineItem?: (rowId: string) => void;
  onEditCatalogKey?: (catalogKey: string) => void;
};

const QUOTATION_GST_RATE_MISSING_PILL_CLASS = cn(
  statusBadgeClass("Missing GST", { tone: "danger" }),
  "inline-flex min-w-[2.75rem] justify-center px-2.5 py-0.5 text-xs font-semibold tabular-nums leading-none"
);

export function QuotationItemsEditor({
  className,
  rows,
  onRowsChange,
  enableSplit,
  onEnableSplitChange,
  enableGstBreakdown,
  terms,
  onTermsChange,
  itemComboboxGroups,
  catalogHints,
  accessoryOptionGroups,
  catalogLoading = false,
  catalogTempItems = [],
  readOnly = false,
  highlightMockLineItemRowIds,
  highlightMockAccessoryRowIds,
  onCreateMock,
  onEditLineItem,
  onEditCatalogKey,
}: QuotationItemsEditorProps) {
  const accessoryOptions = React.useMemo(
    () => accessoryOptionGroups.flatMap((group) => group.items),
    [accessoryOptionGroups]
  );

  const showLineItemEditActions =
    !readOnly && (Boolean(onCreateMock) || Boolean(onEditLineItem));
  const missingGstRateRowIds = React.useMemo(() => {
    if (!enableGstBreakdown) return new Set<string>();
    return new Set(
      quotationUiRowIdsMissingGstRate(rows, catalogHints, catalogTempItems)
    );
  }, [catalogHints, catalogTempItems, enableGstBreakdown, rows]);
  const splitPreviewTables = React.useMemo(() => {
    if (!enableSplit) return { combined: [], bySplit: [] };
    return buildQuotationSplitPreviewTablesFromUiRows(rows, {
      catalogGroups: itemComboboxGroups,
      resolveItemLabel: (key) =>
        resolveQuotationCatalogItemLabel(key, itemComboboxGroups),
      resolveUom: (key) => resolveQuotationCatalogItemUom(key, itemComboboxGroups),
      resolveAmount: (row, qty) =>
        quotationLineAmountForDisplay(qty, row.unitPrice, row.lineTotal),
      formatPrice: (unitPrice) => formatCatalogMoneyForDisplay(unitPrice),
      resolveGstBreakdown: enableGstBreakdown
        ? (row, qty) => {
            const amount = quotationLineAmountForDisplay(
              qty,
              row.unitPrice,
              row.lineTotal
            );
            return quotationLineGstBreakdownForDisplay(
              amount,
              quotationResolvedGstRateForCatalogKey(
                row.catalogItemKey,
                catalogHints,
                catalogTempItems
              )
            );
          }
        : undefined,
    });
  }, [
    catalogHints,
    catalogTempItems,
    enableGstBreakdown,
    enableSplit,
    itemComboboxGroups,
    rows,
  ]);

  const updateRow = React.useCallback(
    (rowId: string, patch: Partial<QuotationUiRow>) => {
      onRowsChange((prev) =>
        prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
      );
    },
    [onRowsChange]
  );

  const setRowCatalogKey = React.useCallback(
    (rowId: string, catalogKey: string) => {
      onRowsChange((prev) =>
        prev.map((row) =>
          row.id === rowId
            ? applyQuotationCatalogKeyToUiRow(
                row,
                catalogKey,
                itemComboboxGroups,
                catalogHints
              )
            : row
        )
      );
    },
    [catalogHints, itemComboboxGroups, onRowsChange]
  );

  const appendLine = React.useCallback(() => {
    onRowsChange((prev) => [...prev, createEmptyQuotationUiRow()]);
  }, [onRowsChange]);

  const removeTableRowsAt = React.useCallback(
    (index: number, row: QuotationUiRow) => {
      onRowsChange((prev) => {
        const removeIds = new Set<string>([row.id]);
        for (let i = index + 1; i < prev.length; i += 1) {
          if (!prev[i]?.isSplitChild) break;
          removeIds.add(prev[i]!.id);
        }
        const next = prev.filter((line) => !removeIds.has(line.id));
        return next.length > 0 ? next : [createEmptyQuotationUiRow()];
      });
    },
    [onRowsChange]
  );

  const insertSplitRowAfter = React.useCallback(
    (afterIndex: number, anchorRow: QuotationUiRow) => {
      onRowsChange((prev) => {
        const used = prev
          .filter((line) => line.catalogItemKey === anchorRow.catalogItemKey)
          .reduce(
            (sum, line) =>
              sum + (Number(line.splitQty || line.qty) || 0),
            0
          );
        const remaining = Math.max(1, (Number(anchorRow.qty) || 0) - used);
        const splitRow = createEmptyQuotationUiRow();
        splitRow.isSplitChild = true;
        splitRow.catalogItemKey = anchorRow.catalogItemKey;
        splitRow.qty = anchorRow.qty;
        splitRow.unitPrice = anchorRow.unitPrice;
        splitRow.uom = anchorRow.uom;
        splitRow.stockOnHand = anchorRow.stockOnHand;
        splitRow.maintainStock = anchorRow.maintainStock;
        splitRow.splitQty = String(remaining);
        const copy = [...prev];
        copy.splice(afterIndex + 1, 0, splitRow);
        return copy;
      });
    },
    [onRowsChange]
  );

  /** Item → Available (+ GST when on); split rows span these with no nested inputs. */
  const leadingColSpan = 5 + (enableGstBreakdown ? 2 : 0);

  return (
    <section
      className={cn("flex min-w-0 w-full flex-col gap-6", className)}
    >
      <div
        className={cn(
          GLASS_TABLE_SHELL_CLASS,
          "w-full max-w-full overflow-x-auto overscroll-x-contain"
        )}
      >
        <Table className={LINE_TABLE_CLASS}>
          <QuotationLineColGroup
            enableGstBreakdown={enableGstBreakdown}
            enableSplit={enableSplit}
          />
          <TableHeader>
            <TableRow>
              <TableHead
                className={cn(QUOTATION_LINE_HEAD_ITEM, QUOTATION_LINE_COL.item)}
              >
                <QuotationLineItemColumnHeader
                  reserveEditSlot={showLineItemEditActions}
                  required
                />
              </TableHead>
              <TableHead className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.qty)}>
                Qty<span className="text-destructive"> *</span>
              </TableHead>
              <TableHead
                className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.price)}
              >
                Price<span className="text-destructive"> *</span>
              </TableHead>
              <TableHead
                className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.amount)}
              >
                Amount
              </TableHead>
              <TableHead
                className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.available)}
              >
                Available
              </TableHead>
              {enableGstBreakdown ? (
                <>
                  <TableHead
                    className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.gstRate)}
                  >
                    GST rate
                  </TableHead>
                  <TableHead
                    className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.gstValue)}
                  >
                    GST value
                  </TableHead>
                </>
              ) : null}
              {enableSplit ? (
                <>
                  <TableHead
                    className={cn(
                      QUOTATION_LINE_HEAD,
                      QUOTATION_LINE_COL.remarksSplit
                    )}
                  >
                    Remarks
                  </TableHead>
                  <TableHead
                    className={cn(
                      QUOTATION_LINE_HEAD,
                      QUOTATION_LINE_COL.splitQty,
                      "whitespace-normal leading-tight"
                    )}
                  >
                    Split Qty
                  </TableHead>
                </>
              ) : (
                <TableHead
                  className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.remarksSplit)}
                >
                  Remarks
                </TableHead>
              )}
              <TableHead
                className={cn(QUOTATION_LINE_HEAD, QUOTATION_LINE_COL.actions)}
                aria-label="Row actions"
              />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => {
              const isLastTableRow = quotationUiRowIsLastTableRow(rows, index);
              const isLastInSplitGroup = quotationUiRowIsLastInSplitGroup(
                rows,
                index
              );
              const isContinuation = quotationUiRowIsSplitContinuation(
                rows,
                index,
                enableSplit,
                itemComboboxGroups
              );
              const stockOnHand = row.stockOnHand?.trim() ?? "";
              const catalogItem = parseCatalogItemKey(row.catalogItemKey);
              const stockBreakdown =
                catalogItem?.kind === "item"
                  ? quotationStockBreakdownForCatalogKey(
                      row.catalogItemKey,
                      catalogHints
                    )
                  : undefined;
              const availableTotalDisplay = quotationAvailableStockTotalDisplay(
                stockOnHand,
                stockBreakdown?.total
              );
              const showStockPopover =
                catalogItem?.kind === "item" && stockBreakdown !== undefined;
              if (isContinuation) {
                const splitAnchorParentIndex =
                  quotationUiRowParentLineIndex(rows, index) ?? index;
                const splitAnchorRow = rows[splitAnchorParentIndex] ?? row;
                const splitChildIsServiceLine = quotationUiRowShowsAccessoryTagger(
                  splitAnchorRow,
                  itemComboboxGroups
                );
                return (
                  <TableRow key={row.id} className="bg-muted/20">
                    <TableCell
                      colSpan={leadingColSpan}
                      className={cn(
                        QUOTATION_LINE_CELL_LEFT,
                        "text-muted-foreground"
                      )}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <CornerDownRight
                          className="size-3.5 shrink-0"
                          aria-hidden
                        />
                        <span className="text-muted-foreground text-xs font-medium">
                          Split
                        </span>
                      </span>
                    </TableCell>
                    <TableCell
                      className={cn(
                        QUOTATION_LINE_CELL_CENTER,
                        QUOTATION_LINE_COL.remarksSplit
                      )}
                    >
                      <QuotationSplitNameSelect
                        value={row.splitName}
                        onValueChange={(value) =>
                          updateRow(row.id, { splitName: value })
                        }
                        disabled={readOnly}
                      />
                    </TableCell>
                    <TableCell
                      className={cn(
                        QUOTATION_LINE_CELL_SPLIT_QTY,
                        QUOTATION_LINE_COL.splitQty
                      )}
                    >
                      <div className="flex w-full justify-center">
                        <Input
                          className={cn(
                            QUOTATION_LINE_INPUT_CLASS,
                            QUOTATION_SPLIT_QTY_FIELD_CLASS
                          )}
                          value={row.splitQty}
                          inputMode="decimal"
                          disabled={readOnly}
                          aria-label="Split quantity"
                          onChange={(event) =>
                            updateRow(row.id, {
                              splitQty: sanitizeQuotationLineQtyInput(
                                event.target.value
                              ),
                            })
                          }
                        />
                      </div>
                    </TableCell>
                    <TableCell
                      className={cn(
                        QUOTATION_LINE_CELL_CENTER,
                        QUOTATION_LINE_COL.actions
                      )}
                    >
                      <div className="flex justify-center gap-0.5">
                        {enableSplit &&
                        !readOnly &&
                        !splitChildIsServiceLine &&
                        isLastInSplitGroup ? (
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="ghost"
                            aria-label="Add split row"
                            onClick={() =>
                              insertSplitRowAfter(index, splitAnchorRow)
                            }
                          >
                            <CopyPlus className="size-3.5" aria-hidden />
                          </Button>
                        ) : null}
                        {isLastTableRow && !readOnly ? (
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="secondary"
                            aria-label="Add line"
                            onClick={appendLine}
                          >
                            <Plus className="size-3.5" aria-hidden />
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="icon-xs"
                          variant="ghost"
                          disabled={readOnly}
                          aria-label="Remove split"
                          onClick={() =>
                            onRowsChange((prev) =>
                              prev.filter((line) => line.id !== row.id)
                            )
                          }
                        >
                          <X className="size-3.5" aria-hidden />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              }

              const isServiceLine = quotationUiRowShowsAccessoryTagger(
                row,
                itemComboboxGroups
              );
              const accessoryStockSections = isServiceLine
                ? quotationAccessoryStockSections(
                    row.serviceItems ?? [],
                    catalogHints,
                    (catalogKey) =>
                      accessoryOptions.find((opt) => opt.id === catalogKey)
                        ?.itemName ?? catalogKey
                  )
                : [];
              const accessoryAvailableDisplay =
                quotationAccessoryAvailablePillDisplay(accessoryStockSections);
              const showAccessoryStockPopover =
                isServiceLine && accessoryStockSections.length > 0;
              const amount = quotationLineAmountForDisplay(
                row.qty,
                row.unitPrice,
                row.lineTotal
              );
              const gstBreakdown = enableGstBreakdown
                ? quotationLineGstBreakdownForDisplay(
                    amount,
                    quotationResolvedGstRateForCatalogKey(
                      row.catalogItemKey,
                      catalogHints,
                      catalogTempItems
                    )
                  )
                : null;
              const highlightMissingGstRate =
                enableGstBreakdown && missingGstRateRowIds.has(row.id);
              const highlightMockLineItem =
                highlightMockLineItemRowIds?.has(row.id) ?? false;
              const highlightMockAccessories =
                highlightMockAccessoryRowIds?.has(row.id) ?? false;

              return (
                <TableRow key={row.id}>
                  <TableCell
                    className={cn(
                      QUOTATION_LINE_CELL_LEFT,
                      QUOTATION_LINE_COL.item
                    )}
                  >
                    <QuotationLineItemSelect
                      value={row.catalogItemKey}
                      resolvedLabel={row.catalogItemLabel}
                      onValueChange={(key) => setRowCatalogKey(row.id, key)}
                      groups={itemComboboxGroups}
                      loading={catalogLoading}
                      disabled={readOnly}
                      comboboxClassName={QUOTATION_LINE_COMBOBOX_CLASS}
                      onCreateMock={
                        onCreateMock
                          ? () => onCreateMock(row.id)
                          : undefined
                      }
                      onEditLineItem={
                        onEditLineItem
                          ? () => onEditLineItem(row.id)
                          : undefined
                      }
                      aria-invalid={highlightMockLineItem}
                    />
                  </TableCell>
                  {isServiceLine ? (
                    <TableCell
                      className={cn(
                        QUOTATION_LINE_CELL_CENTER,
                        QUOTATION_LINE_COL.qty
                      )}
                    >
                      <div className="flex w-full justify-center">
                        <QuotationLineAccessoriesSelect
                          className="max-w-full"
                          value={row.serviceItems ?? []}
                          optionGroups={accessoryOptionGroups}
                          disabled={readOnly}
                          onCreateMock={
                            onCreateMock && !readOnly
                              ? () => onCreateMock(row.id, "serviceTag")
                              : undefined
                          }
                          onValueChange={(serviceItems) =>
                            updateRow(row.id, { serviceItems })
                          }
                          onEditCatalogKey={onEditCatalogKey}
                          aria-invalid={highlightMockAccessories}
                        />
                      </div>
                    </TableCell>
                  ) : (
                    <>
                      <TableCell
                        className={cn(
                          QUOTATION_LINE_CELL_CENTER,
                          QUOTATION_LINE_COL.qty
                        )}
                      >
                        <div className="flex justify-center">
                          <Input
                            className={cn(
                              QUOTATION_LINE_INPUT_CLASS,
                              QUOTATION_LINE_COL.qty,
                              "max-w-full text-center"
                            )}
                            value={row.qty}
                            inputMode="decimal"
                            disabled={readOnly}
                            onChange={(event) =>
                              updateRow(row.id, {
                                qty: sanitizeQuotationLineQtyInput(
                                  event.target.value
                                ),
                              })
                            }
                          />
                        </div>
                      </TableCell>
                      <TableCell
                        className={cn(
                          QUOTATION_LINE_CELL_CENTER,
                          QUOTATION_LINE_COL.price
                        )}
                      >
                        <div className="flex justify-center">
                          <Input
                            className={cn(
                              QUOTATION_LINE_INPUT_CLASS,
                              QUOTATION_LINE_COL.price,
                              "max-w-full text-center"
                            )}
                            value={row.unitPrice}
                            inputMode="decimal"
                            disabled={readOnly}
                            onChange={(event) =>
                              updateRow(row.id, {
                                unitPrice: sanitizeQuotationLinePriceInput(
                                  event.target.value
                                ),
                              })
                            }
                          />
                        </div>
                      </TableCell>
                    </>
                  )}
                  {isServiceLine ? (
                    <TableCell
                      className={cn(
                        QUOTATION_LINE_CELL_CENTER,
                        QUOTATION_LINE_COL.price
                      )}
                    >
                      <div className="flex justify-center">
                        <Input
                          className={cn(
                            QUOTATION_LINE_INPUT_CLASS,
                            QUOTATION_LINE_COL.price,
                            "max-w-full text-center"
                          )}
                          value={row.unitPrice}
                          inputMode="decimal"
                          disabled={readOnly}
                          aria-label="Unit price"
                          onChange={(event) =>
                            updateRow(row.id, {
                              unitPrice: sanitizeQuotationLinePriceInput(
                                event.target.value
                              ),
                            })
                          }
                        />
                      </div>
                    </TableCell>
                  ) : null}
                  <TableCell
                    className={cn(
                      QUOTATION_LINE_CELL_CENTER,
                      QUOTATION_LINE_COL.amount,
                      "text-xs font-medium tabular-nums"
                    )}
                  >
                    {amount}
                  </TableCell>
                  <TableCell
                    className={cn(
                      QUOTATION_LINE_CELL_CENTER,
                      QUOTATION_LINE_COL.available
                    )}
                  >
                    <div className="flex justify-center">
                      {showAccessoryStockPopover ? (
                        <QuotationAccessoryAvailableStockPopover
                          sections={accessoryStockSections}
                          totalDisplay={accessoryAvailableDisplay}
                          disabled={readOnly}
                        />
                      ) : isServiceLine ? (
                        <span className="text-muted-foreground text-xs">—</span>
                      ) : showStockPopover ? (
                        <QuotationAvailableStockPopover
                          totalDisplay={availableTotalDisplay}
                          facilities={stockBreakdown.facilities}
                          totalRaw={stockBreakdown.total}
                          uom={
                            stockBreakdown.uom ??
                            row.uom ??
                            null
                          }
                          disabled={readOnly}
                        />
                      ) : availableTotalDisplay === "—" ? (
                        <span className="text-muted-foreground text-xs">—</span>
                      ) : (
                        <QuotationAvailableStockTotal
                          totalDisplay={availableTotalDisplay}
                        />
                      )}
                    </div>
                  </TableCell>
                  {enableGstBreakdown ? (
                    <>
                      <TableCell
                        className={cn(
                          QUOTATION_LINE_CELL_CENTER,
                          QUOTATION_LINE_COL.gstRate,
                          "text-xs tabular-nums"
                        )}
                      >
                        {highlightMissingGstRate ? (
                          <span
                            className={QUOTATION_GST_RATE_MISSING_PILL_CLASS}
                            aria-invalid
                          >
                            —
                          </span>
                        ) : (
                          (gstBreakdown?.gstRate ?? "—")
                        )}
                      </TableCell>
                      <TableCell
                        className={cn(
                          QUOTATION_LINE_CELL_CENTER,
                          QUOTATION_LINE_COL.gstValue,
                          "text-xs tabular-nums"
                        )}
                      >
                        {gstBreakdown?.gstValue ?? "—"}
                      </TableCell>
                    </>
                  ) : null}
                  {enableSplit ? (
                    <>
                      <TableCell
                        className={cn(
                          QUOTATION_LINE_CELL_CENTER,
                          QUOTATION_LINE_COL.remarksSplit
                        )}
                      >
                        <Input
                          className={QUOTATION_LINE_INPUT_CLASS}
                          value={row.remarks}
                          placeholder="Remarks…"
                          disabled={readOnly}
                          aria-label="Line remarks"
                          onChange={(event) =>
                            updateRow(row.id, { remarks: event.target.value })
                          }
                        />
                      </TableCell>
                      <TableCell
                        className={cn(
                          QUOTATION_LINE_CELL_SPLIT_QTY,
                          QUOTATION_LINE_COL.splitQty
                        )}
                      >
                        {rows[index + 1]?.isSplitChild ? (
                          <div className="flex w-full justify-center">
                            <QuotationSplitBalanceHint
                              className={QUOTATION_SPLIT_QTY_FIELD_CLASS}
                              balance={quotationLineSplitBalanceForDisplay(
                                rows,
                                index
                              )}
                            />
                          </div>
                        ) : null}
                      </TableCell>
                    </>
                  ) : (
                    <TableCell
                      className={cn(
                        QUOTATION_LINE_CELL_CENTER,
                        QUOTATION_LINE_COL.remarksSplit
                      )}
                    >
                      <Input
                        className={QUOTATION_LINE_INPUT_CLASS}
                        value={row.remarks}
                        placeholder="Remarks…"
                        disabled={readOnly}
                        onChange={(event) =>
                          updateRow(row.id, { remarks: event.target.value })
                        }
                      />
                    </TableCell>
                  )}
                  <TableCell
                    className={cn(
                      QUOTATION_LINE_CELL_CENTER,
                      QUOTATION_LINE_COL.actions
                    )}
                  >
                    <div className="flex justify-center gap-0.5">
                      {enableSplit &&
                      !readOnly &&
                      !isServiceLine &&
                      isLastInSplitGroup ? (
                        <Button
                          type="button"
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Add split row"
                          onClick={() => insertSplitRowAfter(index, row)}
                        >
                          <CopyPlus className="size-3.5" aria-hidden />
                        </Button>
                      ) : null}
                      {isLastTableRow && !readOnly ? (
                        <Button
                          type="button"
                          size="icon-xs"
                          variant="secondary"
                          aria-label="Add line"
                          onClick={appendLine}
                        >
                          <Plus className="size-3.5" aria-hidden />
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={readOnly}
                        aria-label="Remove row"
                        onClick={() => removeTableRowsAt(index, row)}
                      >
                        <X className="size-3.5" aria-hidden />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {enableSplit ? (
        <QuotationSplitPreviewStack
          combined={splitPreviewTables.combined}
          bySplit={splitPreviewTables.bySplit}
          enableGstBreakdown={enableGstBreakdown}
        />
      ) : null}

      <MotionSafeTerms
        terms={terms}
        onTermsChange={onTermsChange}
        readOnly={readOnly}
      />
    </section>
  );
}

export function QuotationQuotationTabToggles({
  enableSplit,
  onEnableSplitChange,
  enableGstBreakdown,
  onEnableGstBreakdownChange,
  readOnly,
}: {
  enableSplit: boolean;
  onEnableSplitChange: (enabled: boolean) => void;
  enableGstBreakdown: boolean;
  onEnableGstBreakdownChange: (enabled: boolean) => void;
  readOnly: boolean;
}) {
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-6">
      <div className="flex items-center gap-2">
        <Checkbox
          id="quotation-enable-split"
          checked={enableSplit}
          disabled={readOnly}
          onCheckedChange={(checked) => onEnableSplitChange(checked === true)}
        />
        <Label htmlFor="quotation-enable-split" className="text-sm">
          Enable Split
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="quotation-enable-gst-breakdown"
          checked={enableGstBreakdown}
          disabled={readOnly}
          onCheckedChange={(checked) =>
            onEnableGstBreakdownChange(checked === true)
          }
        />
        <Label htmlFor="quotation-enable-gst-breakdown" className="text-sm">
          Enable GST Breakdown
        </Label>
      </div>
    </div>
  );
}

function QuotationSplitBalanceHint({
  balance,
  className,
}: {
  balance: QuotationLineSplitBalanceDisplay;
  className?: string;
}) {
  if (balance.display === "—") return null;

  return (
    <span
      className={cn(
        "inline-block text-xs font-medium tabular-nums",
        balance.isNegative
          ? "text-destructive"
          : "text-amber-600 dark:text-amber-500",
        className
      )}
      aria-live="polite"
    >
      Bal: {balance.display}
    </span>
  );
}

function MotionSafeTerms({
  terms,
  onTermsChange,
  readOnly,
}: {
  terms: string;
  onTermsChange: (terms: string) => void;
  readOnly: boolean;
}) {
  return (
    <FormField label="Terms &amp; Conditions" htmlFor="quotation-terms">
      <Textarea
        id="quotation-terms"
        rows={6}
        value={terms}
        disabled={readOnly}
        placeholder="Enter payment terms, delivery timeline, warranty, or validity…"
        className="min-h-[9rem] resize-y"
        onChange={(event) => onTermsChange(event.target.value)}
      />
    </FormField>
  );
}