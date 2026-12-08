"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { GLASS_TABLE_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type PriceListRow = {
  id: string;
  itemCode: string;
  itemName: string;
  dlpLabel: string;
  status: string;
};

/**
 * Price list drawer presentation shell — Sheet + glass table + search.
 * V8 OCR/bulk review/store persistence is deferred (business coupling).
 */
export function PriceListDrawer({
  open,
  onOpenChange,
  title = "Price list",
  description = "Review price rows for the selected list.",
  rows,
  onSearchChange,
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  rows: PriceListRow[];
  onSearchChange?: (query: string) => void;
  footer?: React.ReactNode;
}) {
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      [row.itemCode, row.itemName, row.status]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [rows, query]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-4 sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <Input
          type="search"
          placeholder="Search items…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onSearchChange?.(e.target.value);
          }}
          aria-label="Search price list"
        />
        <div className={cn(GLASS_TABLE_SHELL_CLASS, "min-h-0 flex-1")}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>DLP</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs">
                    {row.itemCode}
                  </TableCell>
                  <TableCell>{row.itemName}</TableCell>
                  <TableCell className="tabular-nums">{row.dlpLabel}</TableCell>
                  <TableCell>
                    <StatusBadge status={row.status} compact />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end gap-2">
          {footer}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
