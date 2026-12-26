"use client";

import {
  DashboardConversionBar,
  DashboardCategoryMix,
} from "@/features/dashboard/components/dashboard-charts";
import { useId, useState } from "react";
import type { ComponentProps } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { BillingTrend } from "./billing-trend";
import { TeamMemberAvatar, TeamTable } from "./team-table";
import { DashboardMoney } from "./dashboard-money";
import { Grid } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardMetricCard } from "@/features/dashboard/components/dashboard-metric-card";
import {
  DashboardInventoryPulse,
  DashboardOperationalMetrics,
} from "@/features/dashboard/components/dashboard-operational-metrics";
import {
  formatFirstDailyLoginDate,
  isoDateFromLocalDate,
  localDateFromIsoDate,
} from "@/features/dashboard/model/format-first-daily-login";
import { currentDashboardFinancialYear } from "@/features/dashboard/model/dashboard-period";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import type { PermissionKey } from "@/lib/permissions";

type MetricPermissionCheck = (key: PermissionKey) => boolean;

type DatedPath =
  | "/api/v1/dashboard/money-snapshot"
  | "/api/v1/dashboard/leakage"
  | "/api/v1/dashboard/rep-performance";

function DashboardDatedMetricCard<Path extends DatedPath>(
  props: Omit<
    ComponentProps<typeof DashboardMetricCard<Path>>,
    "params" | "filters"
  >
) {
  const id = useId();
  const [params, setParams] = useState(() => {
    const { from_date, to_date } = currentDashboardFinancialYear(new Date());
    return { from_date, to_date };
  });
  const [from, setFrom] = useState(params.from_date);
  const [to, setTo] = useState(params.to_date);
  const label = `${formatFirstDailyLoginDate(params.from_date)} – ${formatFirstDailyLoginDate(params.to_date)}`;
  const filters = (
    <form
      aria-label={`${props.title} date range`}
      className="flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (from && to && from <= to)
          setParams({ from_date: from, to_date: to });
      }}
    >
      <div className="grid min-w-0 gap-1">
        <Label htmlFor={`${id}-from`}>From</Label>
        <DatePicker
          id={`${id}-from`}
          date={from ? localDateFromIsoDate(from) : undefined}
          onChange={(next) => {
            if (next) setFrom(isoDateFromLocalDate(next));
          }}
          placeholder="From date"
          calendarLabel={`${props.title} from date`}
        />
      </div>
      <div className="grid min-w-0 gap-1">
        <Label htmlFor={`${id}-to`}>To</Label>
        <DatePicker
          id={`${id}-to`}
          date={to ? localDateFromIsoDate(to) : undefined}
          onChange={(next) => {
            if (next) setTo(isoDateFromLocalDate(next));
          }}
          placeholder="To date"
          calendarLabel={`${props.title} to date`}
        />
      </div>
      <Button type="submit" variant="outline" size="sm">
        Apply dates
      </Button>
    </form>
  );
  return (
    <DashboardMetricCard
      {...props}
      params={params}
      description={
        props.description ? `${label} · ${props.description}` : label
      }
      filters={filters}
    >
      {(data) => (
        <>
          {props.children(data)}
          {props.path === "/api/v1/dashboard/money-snapshot" &&
            params.from_date !== params.to_date && (
              <BillingTrend key={label} range={params} />
            )}
        </>
      )}
    </DashboardMetricCard>
  );
}

export function DashboardOverviewMetrics({
  canView = () => true,
}: {
  canView?: MetricPermissionCheck;
}) {
  return (
    <Grid className="sm:grid-cols-1 lg:grid-cols-2">
      {canView("dashboard.money_snapshot.view") && (
        <DashboardDatedMetricCard
          className="col-span-full"
          title="Money Snapshot"
          path="/api/v1/dashboard/money-snapshot"
        >
          {(data) => <DashboardMoney data={data} />}
        </DashboardDatedMetricCard>
      )}
      {canView("dashboard.leakage.view") && (
        <DashboardDatedMetricCard
          title="Returns & Stock Losses"
          path="/api/v1/dashboard/leakage"
        >
          {(data) => (
            <DashboardCategoryMix
              label="Records by category"
              entries={[
                {
                  label: "Sales returns",
                  count: data.sales_return_count,
                  color: "purple",
                  detail: `Quantity: ${formatInventoryQtyForDisplay(data.sales_return_qty)}`,
                },
                {
                  label: "Wastage",
                  count: data.wastage_count,
                  color: "red",
                  detail: `Quantity: ${formatInventoryQtyForDisplay(data.wastage_qty)}`,
                },
                {
                  label: "Returns to vendor",
                  count: data.rtv_count,
                  color: "amber",
                  detail: `Quantity: ${formatInventoryQtyForDisplay(data.rtv_qty)}`,
                },
              ]}
            />
          )}
        </DashboardDatedMetricCard>
      )}
      {canView("dashboard.inventory_pulse.view") && <DashboardInventoryPulse />}
    </Grid>
  );
}

export function DashboardSalesRepPerformance() {
  return (
    <DashboardDatedMetricCard
      title="Performance"
      description="Primary sales executive · Orders and billed orders count distinct references. Orders include enquiries and quotations."
      path="/api/v1/dashboard/rep-performance"
      className="col-span-full"
    >
      {(data) =>
        data.items.length === 0 ? (
          <EmptyState title="No sales performance data for this period" />
        ) : (
          <TeamTable label="Performance table">
            <TableHeader>
              <TableRow>
                <TableHead className="text-left">Team member</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Billed orders</TableHead>
                <TableHead>Conversion</TableHead>
                <TableHead>Confirmed orders</TableHead>
                <TableHead className="text-right">
                  Confirmed order value
                </TableHead>
                <TableHead>Lost enquiries</TableHead>
                <TableHead>Sales returns</TableHead>
                <TableHead>Overdue samples</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((rep) => (
                <TableRow
                  key={rep.sales_executive_id ?? rep.sales_executive_name}
                >
                  <TableCell className="text-left font-medium">
                    <div className="inline-flex items-center gap-2 align-middle">
                      <TeamMemberAvatar name={rep.sales_executive_name} />
                      {rep.sales_executive_name}
                    </div>
                  </TableCell>
                  <TableCell>{rep.reference_count}</TableCell>
                  <TableCell>{rep.billed_reference_count}</TableCell>
                  <TableCell>
                    <DashboardConversionBar value={rep.conversion_rate} />
                  </TableCell>
                  <TableCell>{rep.confirmed_so_count}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    ₹{rep.confirmed_so_value}
                  </TableCell>
                  <TableCell>{rep.lost_enquiry_count}</TableCell>
                  <TableCell>{rep.sales_return_count}</TableCell>
                  <TableCell>{rep.overdue_sample_count}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TeamTable>
        )
      }
    </DashboardDatedMetricCard>
  );
}

export function DashboardCurrentOperations({
  canView = () => true,
}: {
  canView?: MetricPermissionCheck;
}) {
  return (
    <section className="col-span-full min-w-0" aria-label="Current operations">
      <Grid>
        <DashboardOperationalMetrics canView={canView} />
      </Grid>
    </section>
  );
}
