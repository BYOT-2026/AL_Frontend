"use client";

import { BelowDlpUnitPriceHint } from "@/components/shared/below-dlp-unit-price-hint";
import { Plus, X, Undo2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  withKnownFacilities,
  type FacilityBreakdownDirectory,
} from "@/lib/inventory/facility-breakdown";
import { salesCartQuantityPreview } from "@/features/sales-order/model/sales-cart-quantity-preview";
import {
  SalesOrderDraftRowFields,
  createEmptySalesOrderCartRow,
  type SalesOrderCartDraftEditorProps,
} from "./sales-order-cart-draft-editor";
import { FacilityQuantityPopover } from "./facility-quantity-popover";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { ADD_ROW_ICON_BUTTON_CLASS, STATUS_TONE } from "@/lib/status-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SalesCartLine } from "@/features/sales-order/model/sales-cart";
import type { QuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import type { SalesOrderLineDraft } from "@/features/sales-order/model/sales-order-line-draft";
import {
  salesOrderLineIsService,
  type SalesOrderLine,
} from "@/features/sales-order/model/sales-order.types";
import { salesOrderLineAmountPreview } from "@/features/sales-order/model/sales-order-line-amount-preview";
import {
  sanitizeSalesOrderLineQtyInput,
  sanitizeSalesOrderUnitPriceInput,
} from "@/features/sales-order/model/sales-order-line-input";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import {
  filterSalesOrderItemGroups,
  salesOrderTakenItemIds,
} from "@/features/sales-order/model/sales-order-line-uniqueness";
import { DOCUMENT_DETAILS_READONLY_INPUT_CLASS } from "@/lib/document-review-styles";
import { cn } from "@/lib/utils";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";

export type SalesCartSelection = {
  enabled: boolean;
  selectableIds: readonly string[];
  selectedIds: readonly string[];
  onChange: (ids: string[]) => void;
};

export type SalesOrderLinesTableProps = {
  selection?: SalesCartSelection;
  newRows?: SalesOrderCartDraftEditorProps;
  busy?: boolean;
  facilityDirectory?: FacilityBreakdownDirectory;
  lines: SalesOrderLine[];
  catalogHints?: QuotationCatalogHints;
  cartLines?: readonly SalesCartLine[];
  readOnly?: boolean;
  drafts?: Record<string, SalesOrderLineDraft>;
  removedIds?: readonly string[];
  onToggleRemove?: (id: string) => void;
  onLineChange?: (lineId: string, patch: Partial<SalesOrderLineDraft>) => void;
};

export function SalesOrderLinesTable({
  lines,
  selection,
  newRows,
  busy = false,
  facilityDirectory,
  catalogHints,
  cartLines = [],
  readOnly = true,
  drafts,
  onLineChange,
  removedIds = [],
  onToggleRemove,
}: SalesOrderLinesTableProps) {
  const breakdownDirectory = withKnownFacilities(
    facilityDirectory,
    cartLines.flatMap((line) =>
      [...line.available_facilities, ...line.issued_facilities].map(
        (facility) => ({
          id: facility.facility_id,
          name: facility.facility_name,
        })
      )
    )
  );
  const hasActions = Boolean(onToggleRemove || newRows);
  const addRow = () =>
    newRows?.onRowsChange([...newRows.rows, createEmptySalesOrderCartRow()]);
  const addButton = newRows && (
    <Button
      type="button"
      size="icon-sm"
      variant="secondary"
      className={ADD_ROW_ICON_BUTTON_CLASS}
      aria-label="Add line"
      disabled={busy}
      onClick={addRow}
    >
      <Plus className="size-3.5" />
    </Button>
  );
  const cartByLine = new Map(cartLines.map((line) => [line.id, line]));
  return (
    <div className={GLASS_TABLE_SHELL_CLASS}>
      <Table
        className={cn(
          ERP_DATA_TABLE_CLASS,
          "text-xs [&_td]:px-2 [&_td]:py-2 [&_th]:h-9 [&_th]:px-2"
        )}
      >
        <TableHeader>
          <TableRow>
            {selection && (
              <TableHead className="w-8">
                <Checkbox
                  aria-label="Select all unissued lines"
                  disabled={
                    !selection.enabled || !selection.selectableIds.length
                  }
                  checked={
                    selection.selectableIds.length > 0 &&
                    selection.selectedIds.length ===
                      selection.selectableIds.length
                  }
                  indeterminate={
                    selection.selectedIds.length > 0 &&
                    selection.selectedIds.length <
                      selection.selectableIds.length
                  }
                  onCheckedChange={(checked) =>
                    selection.onChange(
                      checked ? [...selection.selectableIds] : []
                    )
                  }
                />
              </TableHead>
            )}
            <TableHead>Item Name</TableHead>
            <TableHead className="text-center">Ordered</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="text-center">Available</TableHead>
            <TableHead className="text-center">Shortage</TableHead>
            <TableHead className="text-center">Issued</TableHead>
            <TableHead className="text-center">Pending</TableHead>
            <TableHead className="text-center">Billed</TableHead>
            {hasActions && (
              <TableHead className="text-center">Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.length === 0 && !newRows?.rows.length ? (
            <TableRow>
              <TableCell
                colSpan={9 + Number(hasActions) + Number(Boolean(selection))}
                className={EMPTY_TABLE_CELL_CLASS}
              >
                <div className="flex items-center justify-center gap-2">
                  No lines on this order. {addButton}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            lines.map((line, index) => {
              const isService = salesOrderLineIsService(line);
              const cart = cartByLine.get(line.id);
              const dlp = catalogHints?.dlpByItemId.get(line.itemId);
              const draft = drafts?.[line.id];
              const qtyValue = draft?.orderedQty ?? line.orderedQty;
              const priceValue = draft?.unitPrice ?? line.unitPrice;
              const quantities =
                !isService && cart
                  ? salesCartQuantityPreview(cart, qtyValue)
                  : null;
              const removed = removedIds.includes(line.id);
              const qtyEditable = !readOnly && !isService && !removed;
              const priceEditable = !readOnly && isService && !removed;
              return (
                <TableRow
                  key={line.id}
                  className={removed ? "opacity-60" : undefined}
                >
                  {selection && (
                    <TableCell>
                      <Checkbox
                        aria-label={`Select ${line.itemName ?? line.skuCode ?? "line"}`}
                        disabled={
                          !selection.enabled ||
                          !selection.selectableIds.includes(line.id)
                        }
                        checked={selection.selectedIds.includes(line.id)}
                        onCheckedChange={(checked) =>
                          selection.onChange(
                            checked
                              ? [...selection.selectedIds, line.id]
                              : selection.selectedIds.filter(
                                  (id) => id !== line.id
                                )
                          )
                        }
                      />
                    </TableCell>
                  )}
                  <TableCell>
                    <div className="font-medium">
                      {line.itemName ?? line.skuCode ?? line.itemId}
                    </div>
                    {line.skuCode ? (
                      <div className="text-muted-foreground text-xs">
                        {line.skuCode}
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {qtyEditable ? (
                      <Input
                        aria-label={`Quantity for ${line.itemName ?? line.skuCode ?? "line"}`}
                        className="mx-auto h-7 w-16 text-center text-xs"
                        type="text"
                        inputMode="decimal"
                        value={qtyValue}
                        onChange={(event) =>
                          onLineChange?.(line.id, {
                            orderedQty: sanitizeSalesOrderLineQtyInput(
                              event.target.value
                            ),
                          })
                        }
                      />
                    ) : isService ? (
                      "—"
                    ) : (
                      formatInventoryQtyForDisplay(line.orderedQty)
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col items-end">
                      {priceEditable ? (
                        <Input
                          aria-label={`Unit price for ${line.itemName ?? line.skuCode ?? "line"}`}
                          className="ml-auto h-7 w-28 pr-0 text-right text-xs tabular-nums md:text-xs"
                          type="text"
                          inputMode="decimal"
                          value={priceValue}
                          onChange={(event) =>
                            onLineChange?.(line.id, {
                              unitPrice: sanitizeSalesOrderUnitPriceInput(
                                event.target.value
                              ),
                            })
                          }
                        />
                      ) : (
                        <span
                          className={cn(
                            "text-xs tabular-nums",
                            readOnly && DOCUMENT_DETAILS_READONLY_INPUT_CLASS
                          )}
                        >
                          {formatSalesMoney(line.unitPrice)}
                        </span>
                      )}
                      <BelowDlpUnitPriceHint unitPrice={priceValue} dlp={dlp} />
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-xs tabular-nums">
                    {!readOnly && !removed && (qtyEditable || priceEditable)
                      ? salesOrderLineAmountPreview(qtyValue, priceValue)
                      : formatSalesMoney(line.lineTotal)}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {!isService && cart ? (
                      <FacilityQuantityPopover
                        label="Available"
                        value={cart.available_stock}
                        facilities={cart.available_facilities}
                        tone="success"
                        directory={breakdownDirectory}
                      />
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {isService || !cart ? (
                      "—"
                    ) : (
                      <span
                        className={
                          isPositiveInventoryQty(quantities?.shortage)
                            ? STATUS_TONE.warning
                            : "text-muted-foreground"
                        }
                      >
                        {formatInventoryQtyForDisplay(quantities?.shortage)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {isService ? (
                      "—"
                    ) : cart ? (
                      <FacilityQuantityPopover
                        label="Issued"
                        value={cart.issued_qty}
                        facilities={cart.issued_facilities}
                        tone="info"
                        directory={breakdownDirectory}
                      />
                    ) : (
                      line.issuedQty
                    )}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {isService
                      ? (cart?.remaining_service_amount ?? "—")
                      : formatInventoryQtyForDisplay(quantities?.pending)}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {isService
                      ? (cart?.billed_service_amount ??
                        line.billedServiceAmount ??
                        "—")
                      : (cart?.billed_qty ?? line.billedQty ?? "—")}
                  </TableCell>
                  {hasActions && (
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {index === lines.length - 1 &&
                          !newRows?.rows.length &&
                          addButton}
                        {onToggleRemove && (
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            className="text-muted-foreground hover:text-destructive"
                            disabled={busy}
                            aria-label={`${removed ? "Restore" : "Remove"} ${line.itemName ?? line.skuCode ?? "line"}`}
                            onClick={() => onToggleRemove(line.id)}
                          >
                            {removed ? (
                              <Undo2 className="size-3.5" />
                            ) : (
                              <X className="size-3.5" />
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
          {newRows?.rows.map((row, index) => (
            <TableRow key={row.key}>
              {selection && <TableCell />}
              <SalesOrderDraftRowFields
                row={row}
                serial={lines.length + index + 1}
                showSerial={false}
                alignMoneyEnd
                itemGroups={filterSalesOrderItemGroups(
                  newRows.itemGroups,
                  salesOrderTakenItemIds(
                    lines
                      .filter((line) => !removedIds.includes(line.id))
                      .map((line) => line.itemId),
                    newRows.rows.map((entry) => entry.itemId),
                    row.itemId
                  ),
                  row.itemId
                )}
                itemsById={newRows.itemsById}
                onChange={(patch) =>
                  newRows.onRowsChange(
                    newRows.rows.map((entry) =>
                      entry.key === row.key ? { ...entry, ...patch } : entry
                    )
                  )
                }
              />
              {["Available", "Shortage", "Issued", "Pending", "Billed"].map(
                (column) => (
                  <TableCell
                    key={column}
                    className="text-muted-foreground text-center"
                  >
                    —
                  </TableCell>
                )
              )}
              <TableCell>
                <div className="flex justify-end gap-1">
                  {index === newRows.rows.length - 1 && addButton}
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive"
                    disabled={busy}
                    aria-label={`Remove new line ${index + 1}`}
                    onClick={() =>
                      newRows.onRowsChange(
                        newRows.rows.filter((entry) => entry.key !== row.key)
                      )
                    }
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
