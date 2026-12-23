"use client";

import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type SalesRequestReviewLine = {
  item: string;
  facility: string;
  quantity: string;
};

export function SalesRequestReviewDialog({
  open,
  onOpenChange,
  title,
  summary,
  details,
  lines,
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  summary: string;
  details: readonly { label: string; value: string }[];
  lines?: readonly SalesRequestReviewLine[];
  busy?: boolean;
  onConfirm: () => void;
}) {
  return (
    <ConfirmationDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      confirmLabel="Request"
      cancelLabel="Back"
      busy={busy}
      onConfirm={onConfirm}
      description={
        <div className="text-foreground space-y-3">
          <p>{summary}</p>
          <dl className="grid gap-1">
            {details.map((detail) => (
              <div
                key={detail.label}
                className="flex justify-between gap-4 text-sm"
              >
                <dt className="text-muted-foreground">{detail.label}</dt>
                <dd className="text-right">{detail.value}</dd>
              </div>
            ))}
          </dl>
          {lines && lines.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Facility</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line) => (
                  <TableRow key={`${line.item}-${line.facility}`}>
                    <TableCell>{line.item}</TableCell>
                    <TableCell>{line.facility}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {line.quantity}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : null}
        </div>
      }
    />
  );
}
