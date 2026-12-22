"use client";

import { TableCell, TableHead } from "@/components/ui/table";
import {
  PURCHASE_QTY_TABLE_CELL_CLASS,
  PURCHASE_QTY_TABLE_HEAD_CLASS,
  purchaseQtyColumnLabel,
  type PurchaseQtyColumnLabelKey,
} from "@/features/purchase-list/model/purchase-list-qty-columns";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { cn } from "@/lib/utils";

export function PurchaseQtyTableHead({
  column,
  className,
}: {
  column: PurchaseQtyColumnLabelKey;
  className?: string;
}) {
  return (
    <TableHead className={cn(PURCHASE_QTY_TABLE_HEAD_CLASS, className)}>
      {purchaseQtyColumnLabel(column)}
    </TableHead>
  );
}

export function PurchaseQtyTableCell({
  value,
  className,
}: {
  value: string | null | undefined;
  className?: string;
}) {
  return (
    <TableCell className={cn(PURCHASE_QTY_TABLE_CELL_CLASS, className)}>
      {formatInventoryQtyForDisplay(value ?? "")}
    </TableCell>
  );
}