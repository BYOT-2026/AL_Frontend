"use client";

import { TableCell, TableHead } from "@/components/ui/table";
import {
  ERP_TABLE_ACTIONS_HEAD_CLASS,
  ERP_TABLE_SERIAL_CELL_CLASS,
  ERP_TABLE_SERIAL_HEAD_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export function TableSerialHead({ className }: { className?: string }) {
  return (
    <TableHead
      className={cn(ERP_TABLE_SERIAL_HEAD_CLASS, className)}
      aria-label="Row number"
    />
  );
}

export function TableSerialCell({
  serial,
  className,
}: {
  serial: number;
  className?: string;
}) {
  return (
    <TableCell className={cn(ERP_TABLE_SERIAL_CELL_CLASS, className)}>
      {serial}
    </TableCell>
  );
}

export function paginatedTableSerial(offset: number, index: number): number {
  return offset + index + 1;
}

export function TableActionsHead({ className }: { className?: string }) {
  return (
    <TableHead
      className={cn(ERP_TABLE_ACTIONS_HEAD_CLASS, className)}
      aria-label="Actions"
    />
  );
}
