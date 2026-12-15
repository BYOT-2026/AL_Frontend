"use client";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import {
  paginatedTableSerial,
  TableSerialCell,
  TableActionsHead,
  TableSerialHead,
} from "@/components/shared/table-serial-column";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ListActiveDisabledStatusFilter } from "@/components/shared/list-active-disabled-status-filter";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatCatalogGoodsTypeForList,
  formatCatalogMaintainStockForList,
} from "@/lib/masters/catalog-sku-list-display";
import { formatItemStatus } from "@/features/item/model/format-item-status";
import { formatBrandForDisplay } from "@/lib/masters/brand/brand-name";
import type { ItemsListViewFilter } from "@/features/item/model/items-list-url";
import type { Item } from "@/features/item/model/item.types";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const ITEM_TABLE_COLUMNS = 9;

export type ItemsScreenProps = {
  className?: string;
  items?: Item[];
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  total?: number;
  offset?: number;
  limit?: number;
  onPageChange?: (offset: number) => void;
  onEditItem?: (item: Item) => void;
  statusView?: ItemsListViewFilter;
  onStatusViewChange?: (view: ItemsListViewFilter) => void;
};

export function ItemsScreen({
  className,
  items = [],
  searchQuery = "",
  onSearchQueryChange,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  total = 0,
  offset = 0,
  limit = 50,
  onPageChange,
  onEditItem,
  statusView = "active",
  onStatusViewChange,
}: ItemsScreenProps) {
  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <ListSearchInput
              className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
              placeholder="Search items…"
              aria-label="Search items"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange?.(event.target.value)}
            />
            {onStatusViewChange ? (
              <ListActiveDisabledStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter items by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive
              ? `${total} matching item${total === 1 ? "" : "s"}`
              : `${total} items`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load items"
            description={
              errorMessage ??
              "Check that the API is running and you are signed in, then try again."
            }
          >
            {onRetry ? (
              <Button type="button" size="sm" variant="outline" onClick={onRetry}>
                Retry
              </Button>
            ) : null}
          </ErrorState>
        ) : (
          <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full")}>
            <Table className={ERP_DATA_TABLE_CLASS}>
              <TableHeader>
                <TableRow>
                  <TableSerialHead />
                  <TableHead>SKU name</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead>Maintain stock</TableHead>
                  <TableHead>Goods Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="tabular-nums">DLP</TableHead>
                  <TableActionsHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={ITEM_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      Loading items…
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={ITEM_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      {searchActive ? "No items match your search" : "No items to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                      <TableCell className="max-w-[14rem] truncate" title={item.skuName}>
                        {item.skuName}
                      </TableCell>
                      <TableCell>{item.uom ?? "—"}</TableCell>
                      <TableCell className="max-w-[8rem] truncate">
                        {item.brand
                          ? formatBrandForDisplay(item.brand)
                          : "—"}
                      </TableCell>
                      <TableCell>{formatCatalogMaintainStockForList(item)}</TableCell>
                      <TableCell>
                        {formatCatalogGoodsTypeForList(item.itemType)}
                      </TableCell>
                      <TableCell>{formatItemStatus(item.status)}</TableCell>
                      <TableCell className="tabular-nums">{item.dlp ?? "—"}</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={TABLE_ROW_ACTION_BUTTON_CLASS}
                          onClick={() => onEditItem?.(item)}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!canPrev}
            onClick={() => onPageChange?.(Math.max(0, offset - limit))}
          >
            Previous
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!canNext}
            onClick={() => onPageChange?.(offset + limit)}
          >
            Next
          </Button>
        </div>
      </ContentArea>
    </PageContainer>
  );
}