"use client";

import { QueueQtyBreakdownCell } from "@/components/erp/queue-qty-breakdown-cell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PurchaseOrderDetail } from "@/features/purchase-order/model/purchase-order.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { EMPTY_TABLE_CELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const PO_DETAIL_SHELL_CLASS =
  "rounded-lg border border-border/60 bg-background/35 p-4 backdrop-blur-md";

export type PurchaseOrderDetailScreenProps = {
  detail: PurchaseOrderDetail;
  className?: string;
};

function totalPoQty(lines: PurchaseOrderDetail["lines"]): number {
  return lines.reduce((sum, line) => sum + (Number(line.poQty) || 0), 0);
}

/** Read-only purchase order (submitted and later). */
export function PurchaseOrderDetailScreen({
  detail,
  className,
}: PurchaseOrderDetailScreenProps) {
  return (
    <div className={cn("w-full space-y-5", className)}>
      <div className={PO_DETAIL_SHELL_CLASS}>
        <div className="w-full max-w-md space-y-1.5">
          <Label className="text-xs">Supplier</Label>
          <Input
            readOnly
            value={detail.supplierName?.trim() || "—"}
            className="h-9 text-xs"
            aria-readonly
          />
        </div>
      </div>

      <div className={cn("overflow-x-auto", PO_DETAIL_SHELL_CLASS)}>
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="w-36 text-left">Item code</TableHead>
              <TableHead className="min-w-[12.5rem] text-left">
                Item name
              </TableHead>
              <TableHead className="w-24 text-left">Plant</TableHead>
              <TableHead className="w-28 text-right">PO qty</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {detail.lines.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={4}
                  className={cn(EMPTY_TABLE_CELL_CLASS, "py-6 text-xs")}
                >
                  No lines on this purchase order.
                </TableCell>
              </TableRow>
            ) : (
              detail.lines.map((line) => {
                return (
                  <TableRow
                    key={line.id}
                    className="border-border/60 hover:bg-foreground/[0.02] dark:hover:bg-white/[0.02]"
                  >
                    <TableCell className="text-left font-mono text-xs text-muted-foreground">
                      {line.itemCode?.trim() || "—"}
                    </TableCell>
                    <TableCell className="text-left text-xs font-medium">
                      {line.itemName}
                    </TableCell>
                    <TableCell className="text-left text-xs">
                      {line.plant?.trim() || "—"}
                    </TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">
                      {formatInventoryQtyForDisplay(line.poQty)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <div className="mt-3 flex items-center justify-end border-t border-border/50 pt-3 text-xs">
          <span className="text-muted-foreground">Total quantity: </span>
          <span className="ml-2 text-sm font-semibold tabular-nums">
            {totalPoQty(detail.lines)}
          </span>
        </div>
      </div>
    </div>
  );
}