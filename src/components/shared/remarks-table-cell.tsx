"use client";

import { TruncatedTextWithTooltip } from "@/components/shared/truncated-text-with-tooltip";
import { TableCell } from "@/components/ui/table";
import { REMARKS_TABLE_CELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type RemarksTextProps = {
  /** Remarks or reason text from the API (empty → em dash). */
  remarks: string | null | undefined;
  className?: string;
  maxWidthClass?: string;
};

/**
 * Standard read-only remarks display: single-line ellipsis in dense tables,
 * full text in a tooltip when truncated. Use for every list/table remarks column.
 */
export function RemarksText({
  remarks,
  className,
  maxWidthClass,
}: RemarksTextProps) {
  return (
    <TruncatedTextWithTooltip
      text={remarks}
      className={className}
      maxWidthClass={maxWidthClass}
    />
  );
}

export type RemarksTableCellProps = RemarksTextProps & {
  cellClassName?: string;
};

export function RemarksTableCell({
  remarks,
  cellClassName,
  className,
  maxWidthClass,
}: RemarksTableCellProps) {
  return (
    <TableCell className={cn(REMARKS_TABLE_CELL_CLASS, cellClassName)}>
      <RemarksText
        remarks={remarks}
        className={cn("block w-full text-left", className)}
        maxWidthClass={maxWidthClass}
      />
    </TableCell>
  );
}