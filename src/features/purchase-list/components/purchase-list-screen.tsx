"use client";

import { Plus, X } from "lucide-react";

import {
  ItemCombobox,
  type ItemComboboxGroup,
} from "@/components/erp/item-combobox";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PurchaseListTab } from "@/features/purchase-list/model/purchase-list-url";
import {
  PurchaseListCreatedByCell,
  PurchaseListRequiredByCell,
} from "@/features/purchase-list/components/purchase-list-linked-sales-orders";
import {
  PurchaseListAllocatedQtyCell,
  PurchaseListShortageQtyCell,
} from "@/features/purchase-list/components/purchase-list-qty-cells";
import {
  PurchaseQtyTableCell,
  PurchaseQtyTableHead,
} from "@/features/purchase-list/components/purchase-list-qty-table";
import {
  PURCHASE_LIST_META_TABLE_CELL_CLASS,
  PURCHASE_LIST_META_TABLE_HEAD_CLASS,
  PURCHASE_QTY_TABLE_CELL_CLASS,
  purchaseQtyColumnLabels,
} from "@/features/purchase-list/model/purchase-list-qty-columns";
import {
  formatPurchaseListIdForDisplay,
  formatPurchaseListSubmittedAtForDisplay,
  purchaseListItemDetailsFromRow,
} from "@/features/purchase-list/model/purchase-list-display";
import { purchaseListRowNeedsItemPicker } from "@/features/purchase-list/lib/purchase-list-item-combobox";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";
import {
  formatInventoryQtyForDisplay,
  formatInventoryQtyForFormInput,
} from "@/lib/inventory/format-inventory-qty";
import {
  ADD_ROW_ICON_BUTTON_CLASS,
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  ERP_TABLE_ACTIONS_HEAD_CLASS,
  ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
  ERP_TABLE_ITEM_DETAILS_HEAD_CLASS,
  ERP_TABLE_ITEM_DETAILS_INNER_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const PURCHASE_LIST_ROW_CELL_INNER_CLASS =
  "flex min-h-7 items-center justify-center";

export type PurchaseListScreenProps = {
  tab: PurchaseListTab;
  onTabChange: (tab: PurchaseListTab) => void;
  draftItems: PurchaseListItem[];
  submittedItems: PurchaseListItem[];
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  selectedIds?: string[];
  onToggleSelected?: (id: string, selected: boolean) => void;
  onPatchDraft?: (
    id: string,
    patch: { itemId?: string; requestedQty?: string; plant?: string }
  ) => void;
  onSelectAllDraft?: (selected: boolean) => void;
  onAddManualRow?: () => void;
  onRemoveManualRow?: (id: string) => void;
  itemComboboxGroups?: ItemComboboxGroup[];
  addManualRowPending?: boolean;
  manualRequiredByFallback?: string | null;
};

function PurchaseListItemDetailsCell({
  row,
  itemComboboxGroups,
  onPatchItemId,
}: {
  row: PurchaseListItem;
  itemComboboxGroups?: ItemComboboxGroup[];
  onPatchItemId?: (itemId: string) => void;
}) {
  if (purchaseListRowNeedsItemPicker(row) && onPatchItemId) {
    return (
      <ItemCombobox
        value={row.itemId ?? ""}
        groups={itemComboboxGroups ?? []}
        className="h-8 text-xs"
        placeholder="Search items…"
        onValueChange={onPatchItemId}
      />
    );
  }

  const { title, meta } = purchaseListItemDetailsFromRow(row);
  return (
    <div className={ERP_TABLE_ITEM_DETAILS_INNER_CLASS}>
      <span className="truncate font-medium" title={title}>
        {title}
      </span>
      <span
        className="text-muted-foreground truncate font-mono text-xs"
        title={meta}
      >
        {meta}
      </span>
    </div>
  );
}

function PurchaseListEditableTable({
  items,
  selectedIds,
  onToggleSelected,
  onPatchDraft,
  onSelectAll,
  onAddManualRow,
  onRemoveManualRow,
  itemComboboxGroups = [],
  addManualRowPending = false,
  manualRequiredByFallback = null,
}: {
  items: PurchaseListItem[];
  selectedIds: string[];
  onToggleSelected?: (id: string, selected: boolean) => void;
  onPatchDraft?: (
    id: string,
    patch: { itemId?: string; requestedQty?: string; plant?: string }
  ) => void;
  onSelectAll?: (selected: boolean) => void;
  onAddManualRow?: () => void;
  onRemoveManualRow?: (id: string) => void;
  itemComboboxGroups?: ItemComboboxGroup[];
  addManualRowPending?: boolean;
  manualRequiredByFallback?: string | null;
}) {
  const columnCount = 9;
  const allSelected =
    items.length > 0 && selectedIds.length === items.length;

  return (
    <div className={GLASS_TABLE_SHELL_CLASS}>
      <Table className={ERP_DATA_TABLE_CLASS}>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all editable rows"
                checked={allSelected}
                onCheckedChange={(value) => onSelectAll?.(value === true)}
              />
            </TableHead>
            <TableHead className={ERP_TABLE_ITEM_DETAILS_HEAD_CLASS}>
              Item details
            </TableHead>
            <TableHead className={PURCHASE_LIST_META_TABLE_HEAD_CLASS}>UOM</TableHead>
            <PurchaseQtyTableHead column="shortage" />
            <PurchaseQtyTableHead column="request" />
            <TableHead className={PURCHASE_LIST_META_TABLE_HEAD_CLASS}>Plant</TableHead>
            <TableHead className={PURCHASE_LIST_META_TABLE_HEAD_CLASS}>
              Created by
            </TableHead>
            <TableHead
              className={cn(
                PURCHASE_LIST_META_TABLE_HEAD_CLASS,
                "min-w-[8.75rem]"
              )}
            >
              Required by
            </TableHead>
            <TableHead className={ERP_TABLE_ACTIONS_HEAD_CLASS}>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columnCount} className={EMPTY_TABLE_CELL_CLASS}>
                <div className="flex items-center justify-center gap-3">
                  <span>No items in purchase list.</span>
                  {onAddManualRow ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1 px-2.5 text-xs"
                      disabled={addManualRowPending}
                      onClick={onAddManualRow}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden />
                      Add item
                    </Button>
                  ) : null}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            items.map((row, index) => (
              <TableRow key={row.id}>
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${row.itemName ?? row.itemCode ?? "row"}`}
                    checked={selectedIds.includes(row.id)}
                    onCheckedChange={(value) =>
                      onToggleSelected?.(row.id, value === true)
                    }
                  />
                </TableCell>
                <TableCell
                  className={cn(
                    ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
                    "min-w-[10rem] max-w-[18rem]"
                  )}
                >
                  <PurchaseListItemDetailsCell
                    row={row}
                    itemComboboxGroups={itemComboboxGroups}
                    onPatchItemId={(itemId) =>
                      onPatchDraft?.(row.id, { itemId })
                    }
                  />
                </TableCell>
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    {row.uom || "—"}
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_QTY_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    <PurchaseListShortageQtyCell row={row} />
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_QTY_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                  <Input
                    key={`${row.id}-qty-${row.requestedQty}`}
                    className="mx-auto h-7 w-24 text-center text-xs tabular-nums"
                    aria-label={`${purchaseQtyColumnLabels.request} for ${row.itemName ?? "item"}`}
                    defaultValue={formatInventoryQtyForFormInput(
                      row.requestedQty
                    )}
                    onBlur={(event) => {
                      const next = event.target.value.trim();
                      if (
                        next !==
                        formatInventoryQtyForFormInput(row.requestedQty)
                      ) {
                        onPatchDraft?.(row.id, { requestedQty: next });
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.currentTarget.blur();
                      }
                    }}
                  />
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                  <Input
                    key={`${row.id}-plant-${row.plant}`}
                    className="mx-auto h-7 w-28 text-center text-xs"
                    aria-label={`Plant for ${row.itemName ?? "item"}`}
                    defaultValue={row.plant}
                    onBlur={(event) => {
                      const next = event.target.value.trim();
                      if (next !== row.plant.trim()) {
                        onPatchDraft?.(row.id, { plant: next });
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.currentTarget.blur();
                      }
                    }}
                  />
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    <PurchaseListCreatedByCell
                      sourceType={row.sourceType}
                      salesOrders={row.salesOrders}
                    />
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    <PurchaseListRequiredByCell
                      sourceType={row.sourceType}
                      createdByName={row.createdByName}
                      manualRequiredByFallback={manualRequiredByFallback}
                      salesOrders={row.salesOrders}
                    />
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className={cn(PURCHASE_LIST_ROW_CELL_INNER_CLASS, "gap-1")}>
                    {index === items.length - 1 && onAddManualRow ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        aria-label="Add manual item"
                        className={ADD_ROW_ICON_BUTTON_CLASS}
                        disabled={addManualRowPending}
                        onClick={onAddManualRow}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden />
                      </Button>
                    ) : null}
                    {row.sourceType.trim().toLowerCase() === "manual" &&
                    onRemoveManualRow ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${row.itemName ?? "manual row"}`}
                        className="text-muted-foreground hover:text-destructive size-7 shrink-0"
                        onClick={() => onRemoveManualRow(row.id)}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden />
                      </Button>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function PurchaseListSubmittedTable({
  items,
  manualRequiredByFallback = null,
}: {
  items: PurchaseListItem[];
  manualRequiredByFallback?: string | null;
}) {
  const columnCount = 11;

  return (
    <div className={GLASS_TABLE_SHELL_CLASS}>
      <Table className={ERP_DATA_TABLE_CLASS}>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">ID</TableHead>
            <TableHead className={ERP_TABLE_ITEM_DETAILS_HEAD_CLASS}>
              Item details
            </TableHead>
            <PurchaseQtyTableHead column="shortage" />
            <PurchaseQtyTableHead column="request" />
            <PurchaseQtyTableHead column="allocated" />
            <PurchaseQtyTableHead column="pending" />
            <TableHead className={PURCHASE_LIST_META_TABLE_HEAD_CLASS}>Plant</TableHead>
            <TableHead className={PURCHASE_LIST_META_TABLE_HEAD_CLASS}>
              Created by
            </TableHead>
            <TableHead
              className={cn(
                PURCHASE_LIST_META_TABLE_HEAD_CLASS,
                "min-w-[8.75rem]"
              )}
            >
              Required by
            </TableHead>
            <TableHead className={PURCHASE_LIST_META_TABLE_HEAD_CLASS}>
              Item status
            </TableHead>
            <TableHead className="min-w-[9.5rem] text-left whitespace-nowrap">
              Submitted at
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columnCount} className={EMPTY_TABLE_CELL_CLASS}>
                No rows in this tab.
              </TableCell>
            </TableRow>
          ) : (
            items.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-mono text-xs">
                  {formatPurchaseListIdForDisplay(row.batchNo)}
                </TableCell>
                <TableCell
                  className={cn(
                    ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
                    "min-w-[10rem] max-w-[18rem]"
                  )}
                >
                  <PurchaseListItemDetailsCell row={row} />
                </TableCell>
                <PurchaseQtyTableCell value={row.requiredQty} />
                <PurchaseQtyTableCell value={row.requestedQty} />
                <TableCell className={PURCHASE_QTY_TABLE_CELL_CLASS}>
                  <PurchaseListAllocatedQtyCell row={row} />
                </TableCell>
                <PurchaseQtyTableCell value={row.pendingQty} />
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    {row.plant || "—"}
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    <PurchaseListCreatedByCell
                      sourceType={row.sourceType}
                      salesOrders={row.salesOrders}
                    />
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    <PurchaseListRequiredByCell
                      sourceType={row.sourceType}
                      createdByName={row.createdByName}
                      manualRequiredByFallback={manualRequiredByFallback}
                      salesOrders={row.salesOrders}
                    />
                  </div>
                </TableCell>
                <TableCell className={PURCHASE_LIST_META_TABLE_CELL_CLASS}>
                  <div className={PURCHASE_LIST_ROW_CELL_INNER_CLASS}>
                    {row.itemStatus?.trim() ? (
                      <StatusBadge status={row.itemStatus} compact />
                    ) : (
                      "—"
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground text-left text-xs tabular-nums whitespace-nowrap">
                  {formatPurchaseListSubmittedAtForDisplay(row.submittedAt)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function PurchaseListScreen({
  tab,
  onTabChange,
  draftItems,
  submittedItems,
  searchQuery = "",
  onSearchQueryChange,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  selectedIds = [],
  onToggleSelected,
  onPatchDraft,
  onSelectAllDraft,
  onAddManualRow,
  onRemoveManualRow,
  itemComboboxGroups,
  addManualRowPending,
  manualRequiredByFallback,
}: PurchaseListScreenProps) {
  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer>
      <ContentArea className="gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <ListSearchInput
            className="h-8 sm:max-w-md"
            placeholder="Search purchase list…"
            aria-label="Search purchase list"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange?.(event.target.value)}
          />
        </div>

        {isError ? (
          <ErrorState
            title="Could not load purchase list"
            description={errorMessage ?? "Try again."}
          >
            {onRetry ? (
              <Button type="button" variant="outline" onClick={onRetry}>
                Retry
              </Button>
            ) : null}
          </ErrorState>
        ) : (
          <Tabs
            value={tab}
            onValueChange={(value) => {
              if (value === "editable" || value === "submitted") {
                onTabChange(value);
              }
            }}
            className="w-full min-w-0 gap-4"
          >
            <div className="relative w-full min-w-0 pb-1">
              <div className="-mx-1 min-w-0 [scrollbar-width:none] overflow-x-auto overscroll-x-contain px-1 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <TabsList
                  variant="line"
                  className="w-max max-w-none gap-3 pr-2 sm:gap-4"
                >
                  <TabsTrigger value="editable" className="flex-none px-0">
                    Editable
                  </TabsTrigger>
                  <TabsTrigger value="submitted" className="flex-none px-0">
                    Submitted
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>

            <TabsContent value="editable" className="relative min-w-0">
              {isLoading ? (
                <p className="text-muted-foreground text-sm">Loading…</p>
              ) : (
                <PurchaseListEditableTable
                  items={draftItems}
                  selectedIds={selectedIds}
                  onToggleSelected={onToggleSelected}
                  onPatchDraft={onPatchDraft}
                  onSelectAll={onSelectAllDraft}
                  onAddManualRow={onAddManualRow}
                  onRemoveManualRow={onRemoveManualRow}
                  itemComboboxGroups={itemComboboxGroups}
                  addManualRowPending={addManualRowPending}
                  manualRequiredByFallback={manualRequiredByFallback}
                />
              )}
            </TabsContent>
            <TabsContent value="submitted" className="relative min-w-0">
              {isLoading ? (
                <p className="text-muted-foreground text-sm">Loading…</p>
              ) : (
                <>
                  {searchActive && submittedItems.length === 0 ? (
                    <p className="text-muted-foreground mb-3 text-sm">
                      No submitted rows match your search.
                    </p>
                  ) : null}
                  <PurchaseListSubmittedTable
                    items={submittedItems}
                    manualRequiredByFallback={manualRequiredByFallback}
                  />
                </>
              )}
            </TabsContent>
          </Tabs>
        )}
      </ContentArea>
    </PageContainer>
  );
}