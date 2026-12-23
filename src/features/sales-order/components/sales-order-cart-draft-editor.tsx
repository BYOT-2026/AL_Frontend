"use client";

import { Plus, X } from "lucide-react";

import {
  ItemCombobox,
  type ItemComboboxGroup,
} from "@/components/erp/item-combobox";
import { BelowDlpUnitPriceHint } from "@/components/shared/below-dlp-unit-price-hint";
import {
  TableSerialCell,
  TableSerialHead,
} from "@/components/shared/table-serial-column";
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
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { Item } from "@/features/item/model/item.types";
import { salesOrderLineAmountPreview } from "@/features/sales-order/model/sales-order-line-amount-preview";
import {
  sanitizeSalesOrderLineQtyInput,
  sanitizeSalesOrderUnitPriceInput,
} from "@/features/sales-order/model/sales-order-line-input";
import {
  filterSalesOrderItemGroups,
  salesOrderTakenItemIds,
} from "@/features/sales-order/model/sales-order-line-uniqueness";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";

export type SalesOrderCartDraftRow = {
  key: string;
  itemId: string;
  orderedQty: string;
  unitPrice: string;
};

export function createEmptySalesOrderCartRow(): SalesOrderCartDraftRow {
  return {
    key: `row-${crypto.randomUUID()}`,
    itemId: "",
    orderedQty: "1",
    unitPrice: "",
  };
}

export function SalesOrderDraftRowFields({
  row,
  serial,
  showSerial = true,
  alignMoneyEnd = false,
  itemGroups,
  itemsById,
  onChange,
}: {
  row: SalesOrderCartDraftRow;
  serial: number;
  showSerial?: boolean;
  alignMoneyEnd?: boolean;
  itemGroups: ItemComboboxGroup[];
  itemsById: ReadonlyMap<string, Item>;
  onChange: (patch: Partial<SalesOrderCartDraftRow>) => void;
}) {
  const item = row.itemId ? itemsById.get(row.itemId) : undefined;
  const dlp = item?.dlp ?? null;
  const service = item?.typeOfSupply === "services";
  return (
    <>
      {showSerial && <TableSerialCell serial={serial} />}
      <TableCell className="min-w-[14rem]">
        <ItemCombobox
          value={row.itemId}
          groups={itemGroups}
          placeholder="Search items..."
          onValueChange={(itemId) => {
            const nextItem = itemsById.get(itemId);
            onChange({
              itemId,
              ...(nextItem?.typeOfSupply === "services"
                ? { orderedQty: "1" }
                : {}),
              unitPrice:
                row.unitPrice.trim() === "" && nextItem?.dlp
                  ? nextItem.dlp.trim()
                  : row.unitPrice,
            });
          }}
        />
      </TableCell>
      <TableCell className="text-center">
        {service ? (
          "—"
        ) : (
          <Input
            aria-label={`Ordered quantity row ${serial}`}
            className="mx-auto h-8 w-20 text-center tabular-nums"
            type="text"
            inputMode="decimal"
            value={row.orderedQty}
            onChange={(event) =>
              onChange({
                orderedQty: sanitizeSalesOrderLineQtyInput(event.target.value),
              })
            }
          />
        )}
      </TableCell>
      <TableCell className={alignMoneyEnd ? "text-right" : "text-center"}>
        <Input
          aria-label={`Unit price row ${serial}`}
          className={
            alignMoneyEnd
              ? "ml-auto h-7 w-28 text-right text-xs tabular-nums md:text-xs"
              : "mx-auto h-8 w-28 text-center tabular-nums"
          }
          type="text"
          inputMode="decimal"
          value={row.unitPrice}
          onChange={(event) =>
            onChange({
              unitPrice: sanitizeSalesOrderUnitPriceInput(event.target.value),
            })
          }
        />
        <BelowDlpUnitPriceHint unitPrice={row.unitPrice} dlp={dlp} />
      </TableCell>
      <TableCell
        className={
          alignMoneyEnd
            ? "text-right text-xs tabular-nums"
            : "text-center tabular-nums"
        }
      >
        {salesOrderLineAmountPreview(row.orderedQty, row.unitPrice)}
      </TableCell>
    </>
  );
}

export type SalesOrderCartDraftEditorProps = {
  rows: SalesOrderCartDraftRow[];
  itemGroups: ItemComboboxGroup[];
  itemsById: ReadonlyMap<string, Item>;
  inventoryByItemId?: ReadonlyMap<string, InventoryItem>;
  onRowsChange: (rows: SalesOrderCartDraftRow[]) => void;
};

export function SalesOrderCartDraftEditor({
  rows,
  itemGroups,
  itemsById,
  onRowsChange,
}: SalesOrderCartDraftEditorProps) {
  const patchRow = (key: string, patch: Partial<SalesOrderCartDraftRow>) => {
    onRowsChange(
      rows.map((row) => (row.key === key ? { ...row, ...patch } : row))
    );
  };

  const removeRow = (key: string) => {
    if (rows.length <= 1) {
      onRowsChange([createEmptySalesOrderCartRow()]);
      return;
    }
    onRowsChange(rows.filter((row) => row.key !== key));
  };

  const addRow = () => {
    onRowsChange([...rows, createEmptySalesOrderCartRow()]);
  };

  return (
    <div className={GLASS_TABLE_SHELL_CLASS}>
      <Table className={ERP_DATA_TABLE_CLASS}>
        <TableHeader>
          <TableRow>
            <TableSerialHead />
            <TableHead>Item Name</TableHead>
            <TableHead className="w-24 text-center">Ordered</TableHead>
            <TableHead className="w-28 text-center">Price</TableHead>
            <TableHead className="w-28 text-center">Amount</TableHead>
            <TableHead className="w-20 text-center" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className={EMPTY_TABLE_CELL_CLASS}>
                No lines yet.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, index) => {
              return (
                <TableRow key={row.key}>
                  <SalesOrderDraftRowFields
                    row={row}
                    serial={index + 1}
                    itemGroups={filterSalesOrderItemGroups(
                      itemGroups,
                      salesOrderTakenItemIds(
                        [],
                        rows.map((entry) => entry.itemId),
                        row.itemId
                      ),
                      row.itemId
                    )}
                    itemsById={itemsById}
                    onChange={(patch) => patchRow(row.key, patch)}
                  />
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        aria-label="Add line"
                        onClick={addRow}
                      >
                        <Plus className="size-4" aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Remove line"
                        onClick={() => removeRow(row.key)}
                      >
                        <X className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function salesOrderCartDraftRowsToCreateLines(
  rows: SalesOrderCartDraftRow[]
): Array<{ itemId: string; orderedQty: string; unitPrice: string }> {
  return rows
    .map((row) => {
      const itemId = row.itemId.trim();
      const orderedQty = row.orderedQty.trim();
      const unitPrice = row.unitPrice.trim();
      if (!itemId || !orderedQty || !unitPrice) return null;
      return { itemId, orderedQty, unitPrice };
    })
    .filter((line): line is NonNullable<typeof line> => line !== null);
}
