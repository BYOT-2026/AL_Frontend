"use client";

import {
  BarChart3,
  Boxes,
  CalendarClock,
  ClipboardList,
  Receipt,
  RotateCcw,
  CreditCard,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import type {
  DashboardData,
  DashboardParams,
  DashboardPath,
} from "@/features/dashboard/api/dashboard-metrics";
import { useDashboardMetric } from "@/features/dashboard/hooks/use-dashboard-metric";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

const metricAppearance = {
  "/api/v1/dashboard/money-snapshot": {
    Icon: Wallet,
    tone: "text-(--status-success-fg) dark:text-(--status-success-fg-dark)",
    surface: "bg-(--status-success-bg) dark:bg-(--status-success-bg-dark)",
  },
  "/api/v1/dashboard/leakage": {
    Icon: RotateCcw,
    tone: "text-(--status-warning-fg) dark:text-(--status-warning-fg-dark)",
    surface: "bg-(--status-warning-bg) dark:bg-(--status-warning-bg-dark)",
  },
  "/api/v1/dashboard/inventory-procurement-pulse": {
    Icon: Boxes,
    tone: "text-(--status-info-fg) dark:text-(--status-info-fg-dark)",
    surface: "bg-(--status-info-bg) dark:bg-(--status-info-bg-dark)",
  },
  "/api/v1/dashboard/unmapped-tally": {
    Icon: Receipt,
    tone: "text-(--status-purple-fg) dark:text-(--status-purple-fg-dark)",
    surface: "bg-(--status-purple-bg) dark:bg-(--status-purple-bg-dark)",
  },
  "/api/v1/dashboard/stuck-sales-orders": {
    Icon: ClipboardList,
    tone: "text-(--status-warning-fg) dark:text-(--status-warning-fg-dark)",
    surface: "bg-(--status-warning-bg) dark:bg-(--status-warning-bg-dark)",
  },
  "/api/v1/dashboard/delivery-payment-status": {
    Icon: CreditCard,
    tone: "text-(--status-info-fg) dark:text-(--status-info-fg-dark)",
    surface: "bg-(--status-info-bg) dark:bg-(--status-info-bg-dark)",
  },
  "/api/v1/dashboard/overdue-samples": {
    Icon: CalendarClock,
    tone: "text-(--status-danger-fg) dark:text-(--status-danger-fg-dark)",
    surface: "bg-(--status-danger-bg) dark:bg-(--status-danger-bg-dark)",
  },
  "/api/v1/dashboard/rep-performance": {
    Icon: BarChart3,
    tone: "text-(--status-purple-fg) dark:text-(--status-purple-fg-dark)",
    surface: "bg-(--status-purple-bg) dark:bg-(--status-purple-bg-dark)",
  },
} satisfies Record<
  DashboardPath,
  { Icon: typeof Wallet; tone: string; surface: string }
>;

export function DashboardMetricCard<Path extends DashboardPath>({
  path,
  params,
  title,
  description,
  className,
  filters,
  children,
}: {
  path: Path;
  params?: DashboardParams<Path>;
  title: string;
  description?: string;
  className?: string;
  filters?: ReactNode;
  children: (data: DashboardData<Path>) => ReactNode;
}) {
  const query = useDashboardMetric(path, params);
  const { Icon, tone, surface } = metricAppearance[path];

  return (
    <Card
      className={cn(
        "surface-frost min-w-0 rounded-2xl ring-0 sm:[--card-spacing:--spacing(5)]",
        className
      )}
    >
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl",
              tone,
              surface
            )}
          >
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <CardTitle className="font-semibold">{title}</CardTitle>
            {description && (
              <CardDescription className="text-xs">
                {description}
              </CardDescription>
            )}
          </div>
        </div>
        {filters}
      </CardHeader>
      <CardContent>
        {query.isPending ? (
          <LoadingState label={`Loading ${title.toLowerCase()}…`} />
        ) : query.isError ? (
          <ErrorState
            title="Could not load these metrics"
            description={userFacingApiMessage(query.error)}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => void query.refetch()}
            >
              Retry
            </Button>
          </ErrorState>
        ) : (
          children(query.data)
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardValues({
  tone,
  values,
  className,
}: {
  className?: string;
  tone?: "purple" | "warning";
  values: readonly (readonly [string, string | number])[];
}) {
  return (
    <dl className={cn("grid grid-cols-2 gap-2", className)}>
      {values.map(([label, value]) => (
        <div
          key={label}
          data-wash={tone}
          className="bg-foreground/5 border-border/60 min-w-0 space-y-1 rounded-lg border p-2.5"
        >
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className="text-lg font-semibold wrap-break-word tabular-nums">
            {typeof value === "number" ? value.toLocaleString("en-IN") : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
