"use client";

import { DashboardCountDonut } from "@/features/dashboard/components/dashboard-charts";
import { StatusBadge } from "@/components/ui/status-badge";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DashboardMetricCard,
  DashboardValues,
} from "@/features/dashboard/components/dashboard-metric-card";
import {
  formatFirstDailyLoginDate,
  isoDateFromLocalDate,
} from "@/features/dashboard/model/format-first-daily-login";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import type { PermissionKey } from "@/lib/permissions";
import { sellingSalesOrderDetailRoute } from "@/lib/routes/master-routes";

const samplePageSize = 10;

function formatAsOfToday() {
  return `As of ${formatFirstDailyLoginDate(isoDateFromLocalDate(new Date()))}`;
}

export function DashboardInventoryPulse() {
  const [input, setInput] = useState("");
  const [threshold, setThreshold] = useState<string>();
  return (
    <DashboardMetricCard
      title="Inventory & Procurement"
      description={formatAsOfToday()}
      path="/api/v1/dashboard/inventory-procurement-pulse"
      params={{ low_stock_threshold: threshold }}
    >
      {(data) => (
        <>
          <DashboardValues
            className="sm:grid-cols-3 max-sm:[&>div:first-child]:col-span-full"
            values={[
              [
                "Pending purchase quantity",
                formatInventoryQtyForDisplay(data.pending_purchase_qty),
              ],
              ["Zero-stock SKUs", data.zero_stock_sku_count],
              ["Low-stock SKUs", data.low_stock_sku_count ?? "—"],
            ]}
          />
          <div className="mt-4 border-t pt-3">
            <DashboardCountDonut
              label="Purchase orders by status"
              entries={[
                {
                  label: "Draft purchase orders",
                  count: data.draft_po_count,
                  color: "amber",
                },
                {
                  label: "Submitted purchase orders",
                  count: data.submitted_po_count,
                  color: "green",
                },
              ]}
            />
          </div>
          <form
            className="mt-4 space-y-2 border-t pt-3"
            onSubmit={(event) => {
              event.preventDefault();
              setThreshold(input.trim() || undefined);
            }}
          >
            <Label htmlFor="dashboard-stock-threshold">
              Low-stock threshold
            </Label>
            <div className="flex gap-2">
              <Input
                id="dashboard-stock-threshold"
                type="number"
                min="0"
                step="any"
                value={input}
                onChange={(event) => setInput(event.target.value)}
              />
              <Button type="submit" variant="outline" size="sm">
                Apply
              </Button>
            </div>
            {threshold !== undefined && (
              <p className="text-muted-foreground text-xs">
                Applied threshold: {threshold}
              </p>
            )}
          </form>
        </>
      )}
    </DashboardMetricCard>
  );
}

function OverdueSamples() {
  const [offset, setOffset] = useState(0);
  return (
    <DashboardMetricCard
      title="Overdue Samples"
      description={formatAsOfToday()}
      path="/api/v1/dashboard/overdue-samples"
      params={{ limit: samplePageSize, offset }}
      className="col-span-full"
    >
      {(data) => (
        <>
          {data.overdue_sample_count > 0 && (
            <p className="mb-3 w-fit rounded-full bg-(--status-danger-bg) px-3 py-1 text-sm font-medium text-(--status-danger-fg) dark:bg-(--status-danger-bg-dark) dark:text-(--status-danger-fg-dark)">
              {data.overdue_sample_count.toLocaleString("en-IN")} overdue
            </p>
          )}
          {data.items.length === 0 && offset === 0 ? (
            <EmptyState title="No overdue samples" />
          ) : (
            <>
              <Table className="bg-foreground/5 [&_thead]:bg-foreground/5">
                <TableHeader>
                  <TableRow>
                    <TableHead>Sample slip</TableHead>
                    <TableHead>Sales order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Sales executive</TableHead>
                    <TableHead>Expected return</TableHead>
                    <TableHead className="text-right">Days overdue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((sample) => (
                    <TableRow key={sample.slip_id}>
                      <TableCell>{sample.slip_number.toUpperCase()}</TableCell>
                      <TableCell>
                        <Link
                          className="text-primary hover:underline"
                          href={sellingSalesOrderDetailRoute(
                            sample.sales_order_id
                          )}
                        >
                          {sample.sales_order_number.toUpperCase()}
                        </Link>
                      </TableCell>
                      <TableCell>{sample.party_name}</TableCell>
                      <TableCell>
                        {sample.sales_executive_name ?? "—"}
                      </TableCell>
                      <TableCell>
                        {formatFirstDailyLoginDate(sample.expected_return_date)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <StatusBadge
                          status={String(sample.days_overdue)}
                          tone="warning"
                          compact
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {(offset > 0 || data.total > data.limit) && (
                <div className="mt-3 flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={offset === 0}
                    onClick={() =>
                      setOffset(Math.max(0, offset - samplePageSize))
                    }
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={offset + data.limit >= data.total}
                    onClick={() => setOffset(offset + data.limit)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </DashboardMetricCard>
  );
}

export function DashboardOperationalMetrics({
  canView = () => true,
}: {
  canView?: (key: PermissionKey) => boolean;
}) {
  const showUnmappedTally = canView("dashboard.unmapped_tally.view");
  const showStuckOrders = canView("dashboard.stuck_sales_orders.view");
  const showPaymentStatus = canView("dashboard.delivery_payment_status.view");
  const showOverdueSamples = canView("dashboard.overdue_samples.view");
  const showSummaryGrid =
    showUnmappedTally || showStuckOrders || showPaymentStatus;

  return (
    <>
      {showSummaryGrid && (
        <div className="col-span-full grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {showUnmappedTally && (
            <DashboardMetricCard
              title="Uninvoiced Orders"
              description={formatAsOfToday()}
              path="/api/v1/dashboard/unmapped-tally"
            >
              {(data) => (
                <DashboardValues
                  tone="purple"
                  className="grid-cols-1 [&_dd]:text-3xl [&_dd]:text-(--status-purple-fg) dark:[&_dd]:text-(--status-purple-fg-dark)"
                  values={[["Unmapped final orders", data.unmapped_tally_count]]}
                />
              )}
            </DashboardMetricCard>
          )}
          {showStuckOrders && (
            <DashboardMetricCard
              title="Pending Sales Orders"
              description={formatAsOfToday()}
              path="/api/v1/dashboard/stuck-sales-orders"
            >
              {(data) => (
                <DashboardValues
                  tone="warning"
                  className="grid-cols-[auto_1fr] [&_dd]:text-2xl [&_dd]:text-(--status-warning-fg) dark:[&_dd]:text-(--status-warning-fg-dark)"
                  values={[
                    ["Sales orders", data.stuck_so_count],
                    ["Order value", `₹${data.stuck_so_value}`],
                  ]}
                />
              )}
            </DashboardMetricCard>
          )}
          {showPaymentStatus && (
            <DashboardMetricCard
              title="Payment Status"
              description={`${formatAsOfToday()} · Orders with the same reference count once.`}
          path="/api/v1/dashboard/delivery-payment-status"
          className="col-span-full xl:col-span-1"
        >
          {(data) => (
            <DashboardCountDonut
              label="Unpaid and partially paid orders"
              entries={[
                {
                  label: "Unpaid orders",
                  count: data.unpaid_count,
                  color: "red",
                },
                {
                  label: "Partially paid orders",
                  count: data.partial_count,
                  color: "amber",
                },
              ]}
            />
          )}
            </DashboardMetricCard>
          )}
        </div>
      )}
      {showOverdueSamples && <OverdueSamples />}
    </>
  );
}
