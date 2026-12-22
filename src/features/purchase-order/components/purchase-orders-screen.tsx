"use client";

import Link from "next/link";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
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
import { PurchaseQueueTable } from "@/features/purchase-list/components/purchase-queue-table";
import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";
import type { PurchaseOrdersListTab } from "@/features/purchase-order/model/purchase-orders-list-url";
import type { PurchaseOrderListItem } from "@/features/purchase-order/model/purchase-order.types";
import {
  formatPurchaseOrderIdForDisplay,
  formatPurchaseOrderListDate,
} from "@/features/purchase-order/model/format-purchase-order-display";
import { isPurchaseOrderDraftStatus } from "@/features/purchase-order/model/purchase-order-draft-status";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { buyingPurchaseOrderDetailRoute } from "@/lib/routes/master-routes";
import { TruncatedTextWithTooltip } from "@/components/shared/truncated-text-with-tooltip";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  ERP_TABLE_ACTIONS_HEAD_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const ROW_LINK = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "min-w-[4.5rem] justify-center"
);

export type PurchaseOrdersScreenProps = {
  tab: PurchaseOrdersListTab;
  onTabChange: (tab: PurchaseOrdersListTab) => void;
  queueItems: PurchaseQueueItem[];
  purchaseListBatchLookup?: ReadonlyMap<string, string>;
  orders: PurchaseOrderListItem[];
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
  queueSelectedKeys?: string[];
  onQueueToggleSelected?: (queueKey: string, selected: boolean) => void;
  onQueueSelectAll?: (selected: boolean) => void;
  onQueueRemoveItem?: (queueKey: string) => void;
  queueRemovingKey?: string | null;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};

export function PurchaseOrdersScreen({
  tab,
  onTabChange,
  queueItems,
  purchaseListBatchLookup,
  orders,
  searchQuery = "",
  onSearchQueryChange,
  queueSelectedKeys = [],
  onQueueToggleSelected,
  onQueueSelectAll,
  onQueueRemoveItem,
  queueRemovingKey = null,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
}: PurchaseOrdersScreenProps) {
  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer>
      <ContentArea className="gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <ListSearchInput
            className="h-8 sm:max-w-md"
            placeholder="Search purchase orders…"
            aria-label="Search purchase orders"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange?.(event.target.value)}
          />
        </div>

        {isError ? (
          <ErrorState
            title="Could not load purchase orders"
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
              if (value === "queue" || value === "orders") {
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
                  <TabsTrigger value="queue" className="flex-none px-0">
                    Queue
                  </TabsTrigger>
                  <TabsTrigger value="orders" className="flex-none px-0">
                    Orders
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>

            <TabsContent value="queue" className="relative min-w-0">
              {isLoading ? (
                <p className="text-muted-foreground text-sm">Loading…</p>
              ) : (
                <PurchaseQueueTable
                  items={queueItems}
                  purchaseListBatchLookup={purchaseListBatchLookup}
                  selectable
                  selectedKeys={queueSelectedKeys}
                  onToggleSelected={onQueueToggleSelected}
                  onToggleSelectAll={onQueueSelectAll}
                  onRemoveItem={onQueueRemoveItem}
                  removingQueueKey={queueRemovingKey}
                />
              )}
            </TabsContent>

            <TabsContent value="orders" className="relative min-w-0">
              {isLoading ? (
                <p className="text-muted-foreground text-sm">Loading…</p>
              ) : (
                <div className={GLASS_TABLE_SHELL_CLASS}>
                  <Table className={ERP_DATA_TABLE_CLASS}>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-left">ID</TableHead>
                        <TableHead className="min-w-[8rem] text-left">
                          Supplier
                        </TableHead>
                        <TableHead className="w-20 text-right">Items</TableHead>
                        <TableHead className="w-24 text-right">
                          Total qty
                        </TableHead>
                        <TableHead className="min-w-[8rem] text-left">
                          Latest remark
                        </TableHead>
                        <TableHead className="min-w-[7rem] text-left">
                          Created by
                        </TableHead>
                        <TableHead className="w-28 text-left">Status</TableHead>
                        <TableHead className="w-28 text-left whitespace-nowrap">
                          Date
                        </TableHead>
                        <TableHead
                          className={cn(
                            ERP_TABLE_ACTIONS_HEAD_CLASS,
                            "text-right"
                          )}
                        />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={9}
                            className={EMPTY_TABLE_CELL_CLASS}
                          >
                            {searchActive
                              ? "No purchase orders match your search."
                              : "No purchase orders yet."}
                          </TableCell>
                        </TableRow>
                      ) : (
                        orders.map((row) => (
                          <TableRow key={row.id}>
                            <TableCell className="text-left font-mono text-xs font-medium uppercase tabular-nums">
                              {formatPurchaseOrderIdForDisplay(row.poNo)}
                            </TableCell>
                            <TableCell className="text-left">
                              {row.supplierName ?? "—"}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {row.lineCount}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {formatInventoryQtyForDisplay(row.totalQty)}
                            </TableCell>
                            <TableCell className="max-w-[14rem] text-left">
                              <TruncatedTextWithTooltip
                                text={row.latestRemark ?? "—"}
                                emptyPlaceholder="—"
                              />
                            </TableCell>
                            <TableCell className="text-left">
                              {row.createdByName ?? "—"}
                            </TableCell>
                            <TableCell className="text-left">
                              <StatusBadge status={row.status} compact />
                            </TableCell>
                            <TableCell className="text-left whitespace-nowrap tabular-nums">
                              {formatPurchaseOrderListDate(row.poDate)}
                            </TableCell>
                            <TableCell className="text-right">
                              <Link
                                href={buyingPurchaseOrderDetailRoute(row.id)}
                                className={ROW_LINK}
                              >
                                {isPurchaseOrderDraftStatus(row.status)
                                  ? "Edit"
                                  : "View"}
                              </Link>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </ContentArea>
    </PageContainer>
  );
}