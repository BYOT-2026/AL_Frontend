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
import { EMPTY_TABLE_CELL_CLASS, GLASS_TABLE_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type PriceListRow = {
  id: string;
  itemName: string;
  partNumber: string;
  uom: string;
  dlpLabel: string;
};

/**
 * Price list drawer — Sheet from the right + searchable glass table.
 */
export function PriceListDrawer({
  open,
  onOpenChange,
  title = "Price list",
  description,
  rows,
  isLoading = false,
  onSearchChange,
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  rows: PriceListRow[];
  isLoading?: boolean;
  onSearchChange?: (query: string) => void;
  footer?: React.ReactNode;
}) {
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      [row.itemName, row.partNumber, row.uom, row.dlpLabel]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [rows, query]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-4 sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {description ? (
            <SheetDescription>{description}</SheetDescription>
          ) : null}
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
        <div className={cn(GLASS_TABLE_SHELL_CLASS, "min-h-0 flex-1 overflow-auto")}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item name</TableHead>
                <TableHead>Part number</TableHead>
                <TableHead>Units</TableHead>
                <TableHead className="text-right">DLP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className={EMPTY_TABLE_CELL_CLASS}>
                    Loading price list…
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className={EMPTY_TABLE_CELL_CLASS}>
                    {query.trim() ? "No items match your search" : "No items to show"}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="max-w-[12rem] truncate" title={row.itemName}>
                      {row.itemName}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{row.partNumber}</TableCell>
                    <TableCell>{row.uom}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.dlpLabel}</TableCell>
                  </TableRow>
                ))
              )}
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