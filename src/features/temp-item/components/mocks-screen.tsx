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
import { ListActiveConvertedStatusFilter } from "@/components/shared/list-active-converted-status-filter";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMockStatus } from "@/features/temp-item/model/format-mock-status";
import { formatBrandForDisplay } from "@/lib/masters/brand/brand-name";
import {
  formatCatalogGoodsTypeForList,
  formatCatalogMaintainStockForList,
} from "@/lib/masters/catalog-sku-list-display";
import type { TempItemsListViewFilter } from "@/features/temp-item/model/temp-items-list-url";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { isActiveLeadOrMock } from "@/lib/masters/master-record-status";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const MOCK_TABLE_COLUMNS = 9;

export type MocksScreenProps = {
  className?: string;
  mocks?: TempItem[];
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
  onEditMock?: (mock: TempItem) => void;
  onViewMock?: (mock: TempItem) => void;
  statusView?: TempItemsListViewFilter;
  onStatusViewChange?: (view: TempItemsListViewFilter) => void;
};

export function MocksScreen({
  className,
  mocks = [],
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
  onEditMock,
  onViewMock,
  statusView = "active",
  onStatusViewChange,
}: MocksScreenProps) {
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
              placeholder="Search mocks…"
              aria-label="Search mocks"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange?.(event.target.value)}
            />
            {onStatusViewChange ? (
              <ListActiveConvertedStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter mocks by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive
              ? `${total} matching mock${total === 1 ? "" : "s"}`
              : `${total} mocks`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load mocks"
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
                {isLoading && mocks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={MOCK_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      Loading mocks…
                    </TableCell>
                  </TableRow>
                ) : mocks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={MOCK_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      {searchActive ? "No mocks match your search" : "No mocks to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  mocks.map((mock, index) => (
                    <TableRow key={mock.id}>
                      <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                      <TableCell className="max-w-[14rem] truncate" title={mock.skuName}>
                        {mock.skuName}
                      </TableCell>
                      <TableCell>{mock.uom ?? "—"}</TableCell>
                      <TableCell className="max-w-[8rem] truncate">
                        {mock.brand
                          ? formatBrandForDisplay(mock.brand)
                          : "—"}
                      </TableCell>
                      <TableCell>{formatCatalogMaintainStockForList(mock)}</TableCell>
                      <TableCell>
                        {formatCatalogGoodsTypeForList(mock.itemType)}
                      </TableCell>
                      <TableCell>{formatMockStatus(mock.status)}</TableCell>
                      <TableCell className="tabular-nums">{mock.dlp ?? "—"}</TableCell>
                      <TableCell>
                        {isActiveLeadOrMock(mock.status) ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className={TABLE_ROW_ACTION_BUTTON_CLASS}
                            onClick={() => onEditMock?.(mock)}
                          >
                            Edit
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className={TABLE_ROW_ACTION_BUTTON_CLASS}
                            onClick={() => onViewMock?.(mock)}
                          >
                            View
                          </Button>
                        )}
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