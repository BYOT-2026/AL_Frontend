"use client";

import * as React from "react";
import { Paperclip } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { TableSerialCell, TableSerialHead } from "@/components/shared/table-serial-column";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { inventoryItemDetailsMetaLine } from "@/features/inventory/model/inventory-display";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
  ERP_TABLE_ITEM_DETAILS_HEAD_CLASS,
  ERP_TABLE_ITEM_DETAILS_INNER_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  PRICE_LIST_FLOATING_PANEL_CLASS,
} from "@/lib/status-styles";
import { haystackMatchesListSearch } from "@/lib/search/list-haystack-search";
import { cn } from "@/lib/utils";

export type PriceListRow = {
  id: string;
  itemName: string;
  partNumber: string;
  brand: string | null;
  uom: string;
  dlpLabel: string;
};

const PRICE_LIST_TABLE_COLUMNS = 3;

/** Floating right panel (~30vw), inset from edges (V8 price list reference). */
export const PRICE_LIST_PANEL_CLASS = cn(
  PRICE_LIST_FLOATING_PANEL_CLASS,
  "z-[60] flex max-h-[calc(100dvh-2rem)] w-[30vw] min-w-[22rem] max-w-none flex-col gap-0 overflow-hidden p-0 ring-0",
  "[&_[data-slot=dialog-close]]:top-3 [&_[data-slot=dialog-close]]:right-3",
  "!top-4 !right-4 !bottom-4 !left-auto !translate-x-0 !translate-y-0",
  "data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-right-10 data-open:zoom-in-100",
  "data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-right-10 data-closed:zoom-out-100"
);

function priceListItemDetailsMeta(row: PriceListRow): string {
  return inventoryItemDetailsMetaLine({
    itemId: row.id,
    skuCode: row.partNumber.trim() === "—" ? null : row.partNumber.trim() || null,
    itemName: row.itemName,
    brand: row.brand,
    uom: row.uom.trim() === "—" ? null : row.uom.trim() || null,
    status: null,
    category: null,
    facilities: [],
    total: "0",
  });
}

/**
 * Price list — floating right panel + searchable two-column table (item details, DLP).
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
  const deferredQuery = React.useDeferredValue(query);

  React.useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  const filtered = React.useMemo(() => {
    if (!deferredQuery.trim()) return rows;
    return rows.filter((row) =>
      haystackMatchesListSearch(
        [
          row.itemName,
          row.partNumber,
          row.brand,
          row.uom,
          row.dlpLabel,
          priceListItemDetailsMeta(row),
        ].join(" "),
        deferredQuery
      )
    );
  }, [rows, deferredQuery]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={PRICE_LIST_PANEL_CLASS} showCloseButton>
        <DialogHeader className="shrink-0 border-b border-border/60 px-4 py-3 pr-12">
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 py-3">
          <ListSearchInput
            className="h-8 w-full max-w-none"
            placeholder="Search items…"
            aria-label="Search price list"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              onSearchChange?.(event.target.value);
            }}
          />

          <div
            className={cn(
              GLASS_TABLE_SHELL_CLASS,
              "min-h-0 flex-1 overflow-x-auto overflow-y-auto"
            )}
          >
            <Table className={cn(ERP_DATA_TABLE_CLASS, "min-w-0")}>
              <TableHeader>
                <TableRow>
                  <TableSerialHead />
                  <TableHead className={ERP_TABLE_ITEM_DETAILS_HEAD_CLASS}>
                    Item details
                  </TableHead>
                  <TableHead className="whitespace-nowrap">DLP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={PRICE_LIST_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading price list…
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={PRICE_LIST_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      {query.trim()
                        ? "No items match your search"
                        : "No items to show"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((row, index) => {
                    const meta = priceListItemDetailsMeta(row);
                    return (
                      <TableRow key={row.id}>
                        <TableSerialCell serial={index + 1} />
                        <TableCell
                          className={cn(
                            ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
                            "max-w-[12rem]"
                          )}
                        >
                          <div className={ERP_TABLE_ITEM_DETAILS_INNER_CLASS}>
                            <span
                              className="truncate font-medium"
                              title={row.itemName}
                            >
                              {row.itemName}
                            </span>
                            <span
                              className="text-muted-foreground truncate font-mono text-xs"
                              title={meta}
                            >
                              {meta}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="tabular-nums whitespace-nowrap">
                          {row.dlpLabel}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 shrink-0 border-t border-border/60 bg-transparent px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              toast.info("Attach is not available yet — the backend team will wire this up.");
            }}
          >
            <Paperclip className="size-4" aria-hidden />
            Attach Price List
          </Button>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {footer}
            <DialogClose render={<Button type="button" variant="outline" />}>
              Close
            </DialogClose>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}