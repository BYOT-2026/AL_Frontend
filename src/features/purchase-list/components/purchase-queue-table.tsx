"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PurchaseQueuePurchaseListIdCell } from "@/features/purchase-list/components/purchase-list-linked-sales-orders";
import {
  PurchaseQtyTableCell,
  PurchaseQtyTableHead,
} from "@/features/purchase-list/components/purchase-list-qty-table";
import { batchNosForQueueRow } from "@/features/purchase-list/model/purchase-queue-batch-lookup";
import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";
import {
  purchaseQueueItemCodeLabel,
  purchaseQueueItemNameLabel,
} from "@/features/purchase-list/model/purchase-list-display";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
  ERP_TABLE_ACTIONS_HEAD_CLASS,
  ERP_TABLE_ITEM_DETAILS_HEAD_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type PurchaseQueueTableProps = {
  items: PurchaseQueueItem[];
  purchaseListBatchLookup?: ReadonlyMap<string, string>;
  selectable?: boolean;
  selectedKeys?: string[];
  onToggleSelected?: (queueKey: string, selected: boolean) => void;
  onToggleSelectAll?: (selected: boolean) => void;
  onRemoveItem?: (queueKey: string) => void;
  removingQueueKey?: string | null;
};

function queueItemLabel(row: PurchaseQueueItem): string {
  return row.itemName?.trim() || row.itemCode?.trim() || row.itemId;
}

export function PurchaseQueueTable({
  items,
  purchaseListBatchLookup,
  selectable = false,
  selectedKeys = [],
  onToggleSelected,
  onToggleSelectAll,
  onRemoveItem,
  removingQueueKey = null,
}: PurchaseQueueTableProps) {
  const batchLookup = purchaseListBatchLookup ?? new Map<string, string>();
  const showActions = onRemoveItem != null;
  const colSpan =
    (selectable ? 10 : 9) + (showActions ? 1 : 0);
  const allSelected =
    selectable && items.length > 0 && selectedKeys.length === items.length;

  return (
    <div className={GLASS_TABLE_SHELL_CLASS}>
      <Table className={ERP_DATA_TABLE_CLASS}>
        <TableHeader>
          <TableRow>
            {selectable ? (
              <TableHead className="w-10 text-center">
                <Checkbox
                  aria-label="Select all queue items"
                  checked={allSelected}
                  onCheckedChange={(value) =>
                    onToggleSelectAll?.(value === true)
                  }
                />
              </TableHead>
            ) : null}
            <TableHead className="w-36 text-left">Item code</TableHead>
            <TableHead
              className={cn(
                ERP_TABLE_ITEM_DETAILS_HEAD_CLASS,
                "min-w-[12.5rem]"
              )}
            >
              Item name
            </TableHead>
            <TableHead className="w-16 text-left">UOM</TableHead>
            <TableHead className="w-24 text-left">Plant</TableHead>
            <PurchaseQtyTableHead column="required" />
            <PurchaseQtyTableHead column="request" />
            <PurchaseQtyTableHead column="allocated" />
            <PurchaseQtyTableHead column="pending" />
            <TableHead className="w-36 text-left">From purchase list</TableHead>
            {showActions ? (
              <TableHead className={ERP_TABLE_ACTIONS_HEAD_CLASS}>
                <span className="sr-only">Actions</span>
              </TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={colSpan} className={EMPTY_TABLE_CELL_CLASS}>
                No pending items in the purchase queue. Submit rows from
                Purchase List to queue them for PO creation.
              </TableCell>
            </TableRow>
          ) : (
            items.map((row) => (
              <TableRow key={row.queueKey}>
                {selectable ? (
                  <TableCell className="text-center">
                    <Checkbox
                      aria-label={`Select ${queueItemLabel(row)}`}
                      checked={selectedKeys.includes(row.queueKey)}
                      onCheckedChange={(value) =>
                        onToggleSelected?.(row.queueKey, value === true)
                      }
                    />
                  </TableCell>
                ) : null}
                <TableCell className="text-left font-mono text-xs text-muted-foreground">
                  {purchaseQueueItemCodeLabel(row)}
                </TableCell>
                <TableCell className={ERP_TABLE_ITEM_DETAILS_CELL_CLASS}>
                  {purchaseQueueItemNameLabel(row)}
                </TableCell>
                <TableCell className="text-left">{row.uom}</TableCell>
                <TableCell className="text-left">{row.plant || "—"}</TableCell>
                <PurchaseQtyTableCell value={row.requiredQty} />
                <PurchaseQtyTableCell value={row.requestedQty} />
                <PurchaseQtyTableCell value={row.allocatedQty} />
                <PurchaseQtyTableCell value={row.pendingQty} />
                <TableCell className="text-left">
                  <PurchaseQueuePurchaseListIdCell
                    batchNos={batchNosForQueueRow(
                      row.purchaseListItemIds,
                      batchLookup
                    )}
                  />
                </TableCell>
                {showActions ? (
                  <TableCell className="text-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${queueItemLabel(row)} from queue`}
                      className="text-muted-foreground hover:text-destructive size-7"
                      disabled={removingQueueKey != null}
                      onClick={() => onRemoveItem?.(row.queueKey)}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  </TableCell>
                ) : null}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}