"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";

import {
  findItemComboboxOption,
  ItemCombobox,
  type ItemComboboxGroup,
} from "@/components/erp/item-combobox";
import { QueueQtyBreakdownCell } from "@/components/erp/queue-qty-breakdown-cell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PurchaseOrderCreateDraftLine } from "@/features/purchase-order/model/purchase-order-create-draft";
import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";
import {
  createManualPurchaseOrderDraftLine,
  isManualPurchaseOrderDraftLine,
  purchaseOrderDraftLineFromQueue,
  purchaseQueueQtyNumber,
} from "@/features/purchase-order/model/purchase-order-create-draft";
import {
  PURCHASE_ORDER_QUEUE_ADD_PLACEHOLDER,
  purchaseOrderQueueAddOptionLabel,
} from "@/features/purchase-order/model/purchase-order-queue-add-label";
import {
  ADD_ROW_ICON_BUTTON_CLASS,
  EMPTY_TABLE_CELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const PO_CREATE_SHELL_CLASS =
  "rounded-lg border border-border/60 bg-background/35 p-5 backdrop-blur-md";

export type PurchaseOrderCreateScreenProps = {
  supplierId: string;
  onSupplierIdChange: (supplierId: string) => void;
  supplierOptions: { value: string; label: string }[];
  suppliersLoading?: boolean;
  onNewSupplier: () => void;
  draftLines: PurchaseOrderCreateDraftLine[];
  onDraftLinesChange: (lines: PurchaseOrderCreateDraftLine[]) => void;
  availableQueueItems: PurchaseQueueItem[];
  itemComboboxGroups?: ItemComboboxGroup[];
  className?: string;
};

export function PurchaseOrderCreateScreen({
  supplierId,
  onSupplierIdChange,
  supplierOptions,
  suppliersLoading = false,
  onNewSupplier,
  draftLines,
  onDraftLinesChange,
  availableQueueItems,
  itemComboboxGroups = [],
  className,
}: PurchaseOrderCreateScreenProps) {
  const [addQueueKey, setAddQueueKey] = React.useState("");

  function removeLine(queueKey: string) {
    const next = draftLines.filter((row) => row.queueKey !== queueKey);
    onDraftLinesChange(
      next.length === 0 ? [createManualPurchaseOrderDraftLine()] : next
    );
  }

  function addManualLine() {
    onDraftLinesChange([...draftLines, createManualPurchaseOrderDraftLine()]);
  }

  function setLineCatalogItem(queueKey: string, itemId: string) {
    const option = findItemComboboxOption(itemComboboxGroups, itemId);
    if (!option) return;
    onDraftLinesChange(
      draftLines.map((row) =>
        row.queueKey === queueKey
          ? {
              ...row,
              itemId: option.id,
              itemCode: option.itemCode ?? null,
              itemName: option.itemName,
              uom: option.uom ?? row.uom,
            }
          : row
      )
    );
  }

  function updatePlant(queueKey: string, plant: string) {
    onDraftLinesChange(
      draftLines.map((row) =>
        row.queueKey === queueKey ? { ...row, plant } : row
      )
    );
  }

  function addQueueItem(queueKey: string) {
    const match = availableQueueItems.find((row) => row.queueKey === queueKey);
    if (!match) return;
    onDraftLinesChange([...draftLines, purchaseOrderDraftLineFromQueue(match)]);
  }

  function updatePoQty(queueKey: string, raw: string) {
    const normalized =
      raw === "" ? "" : String(Math.max(0, Number(raw) || 0));
    onDraftLinesChange(
      draftLines.map((row) =>
        row.queueKey === queueKey ? { ...row, poQty: normalized } : row
      )
    );
  }

  return (
    <div className={cn("w-full space-y-5", className)}>
      <div className={cn("space-y-4", PO_CREATE_SHELL_CLASS)}>
        <div className="w-full max-w-md space-y-1.5">
          <Label className="text-xs" htmlFor="po-create-supplier">
            Supplier <span className="text-destructive">*</span>
          </Label>
          <SearchableSelect
            id="po-create-supplier"
            value={supplierId}
            onValueChange={onSupplierIdChange}
            options={supplierOptions}
            disabled={suppliersLoading}
            placeholder="Select supplier..."
            searchPlaceholder="Search suppliers..."
            emptyText="No supplier"
            footerAction={{
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  New Supplier
                </span>
              ),
              onSelect: onNewSupplier,
            }}
          />
        </div>

        <div className="overflow-x-auto rounded-md border border-border/60">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead className="w-36 text-left">Item code</TableHead>
                <TableHead className="min-w-[12.5rem] text-left">
                  Item name
                </TableHead>
                <TableHead className="w-24 text-left">Plant</TableHead>
                <TableHead className="w-24 pr-8 text-right">Qty</TableHead>
                <TableHead className="w-28 text-right">PO qty</TableHead>
                <TableHead className="w-14 text-center" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {draftLines.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={6}
                    className={cn(EMPTY_TABLE_CELL_CLASS, "py-6 text-xs")}
                  >
                    No lines yet. Add an item below or pick rows from the
                    purchase queue.
                  </TableCell>
                </TableRow>
              ) : (
                draftLines.map((line, lineIndex) => (
                  <TableRow
                    key={line.queueKey}
                    className="border-border/60"
                  >
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {line.itemCode?.trim() || "—"}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {isManualPurchaseOrderDraftLine(line) &&
                      !line.itemId?.trim() ? (
                        <ItemCombobox
                          value=""
                          groups={itemComboboxGroups}
                          className="h-8 text-xs"
                          placeholder="Search items…"
                          onValueChange={(itemId) =>
                            setLineCatalogItem(line.queueKey, itemId)
                          }
                        />
                      ) : (
                        line.itemName
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      {isManualPurchaseOrderDraftLine(line) ? (
                        <Input
                          className="h-7 w-28 text-xs"
                          aria-label={`Plant for ${line.itemName || "item"}`}
                          value={line.plant}
                          onChange={(event) =>
                            updatePlant(line.queueKey, event.target.value)
                          }
                        />
                      ) : (
                        line.plant?.trim() || "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isManualPurchaseOrderDraftLine(line) ? (
                        <span className="text-muted-foreground text-xs">—</span>
                      ) : (
                        <QueueQtyBreakdownCell
                          requiredQty={line.requiredQty}
                          orderQty={line.requestedQty}
                          allocatedQty={line.allocatedQty}
                          reservedQty={line.reservedQty}
                          pendingQty={line.pendingQty}
                        />
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="text"
                        inputMode="decimal"
                        aria-label={`PO quantity for ${line.itemName}`}
                        value={line.poQty}
                        onChange={(event) =>
                          updatePoQty(line.queueKey, event.target.value)
                        }
                        className="ml-auto h-7 w-24 text-right text-xs font-semibold tabular-nums"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-end gap-1">
                        {lineIndex === draftLines.length - 1 ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            aria-label="Add item row"
                            className={ADD_ROW_ICON_BUTTON_CLASS}
                            onClick={addManualLine}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden />
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${line.itemName || "line"}`}
                          onClick={() => removeLine(line.queueKey)}
                          className="text-muted-foreground hover:text-destructive h-7 w-7"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {availableQueueItems.length > 0 ? (
          <div className="flex max-w-md items-center gap-2">
            <div className="min-w-[14rem] flex-1">
              <Select
                value={addQueueKey}
                onValueChange={(value) => {
                  if (value) {
                    addQueueItem(value);
                    setAddQueueKey("");
                  }
                }}
              >
                <SelectTrigger
                  className="h-8 w-full text-xs"
                  aria-label="Add item from Purchase Queue"
                >
                  <SelectValue placeholder={PURCHASE_ORDER_QUEUE_ADD_PLACEHOLDER} />
                </SelectTrigger>
                <SelectContent
                  align="start"
                  alignItemWithTrigger={false}
                  className="border-border/60 shadow-xl"
                >
                  {availableQueueItems.map((row) => (
                    <SelectItem key={row.queueKey} value={row.queueKey}>
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <Plus
                          className="text-muted-foreground h-3 w-3"
                          aria-hidden
                        />
                        {purchaseOrderQueueAddOptionLabel(row)}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}