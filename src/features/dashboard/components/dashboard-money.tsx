import { rupees } from "../model/billing-trend";
import { amountWidths } from "../model/amount-widths";
import {
  Banknote,
  CircleDollarSign,
  ReceiptText,
  Undo2,
  Wallet,
} from "lucide-react";
import type { DashboardData } from "../api/dashboard-metrics";
import { cn } from "@/lib/utils";

type Snapshot = DashboardData<"/api/v1/dashboard/money-snapshot">;

const metrics = [
  ["outstanding", "Outstanding", Wallet, "text-(--status-warning-border-dark)"],
  [
    "total_billed",
    "Total billed",
    ReceiptText,
    "text-(--status-info-border-dark)",
  ],
  ["collected", "Collected", Banknote, "text-(--status-success-border-dark)"],
  [
    "applied_credit_notes",
    "Applied credit notes",
    CircleDollarSign,
    "text-(--status-purple-border-dark)",
  ],
  [
    "pending_refunds",
    "Pending refunds",
    Undo2,
    "text-(--status-danger-border-dark)",
  ],
] as const satisfies readonly (readonly [
  keyof Snapshot,
  string,
  typeof Wallet,
  string,
])[];

export function DashboardMoney({ data }: { data: Snapshot }) {
  const widths = amountWidths(metrics.map(([key]) => data[key]));
  return (
    <figure aria-label="Amounts in rupees">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {metrics.map(([key, label, Icon, tone], index) => {
          const featured = key === "outstanding";
          return (
            <div
              key={key}
              data-metric={key}
              className={cn(
                "@container relative flex min-w-0 flex-col gap-3 overflow-hidden rounded-xl border p-3 sm:p-4",
                featured
                  ? "col-span-2 border-indigo-400/30 bg-linear-to-br from-indigo-400/25 to-indigo-500/10 lg:col-span-1"
                  : "border-border/60 bg-foreground/5"
              )}
            >
              {featured && (
                <svg
                  aria-hidden="true"
                  className="absolute -top-12 -right-12 size-44 text-indigo-500/15 dark:text-indigo-300/15"
                  viewBox="0 0 160 160"
                  fill="none"
                  stroke="currentColor"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <circle key={i} cx="88" cy="70" r={20 + i * 5} />
                  ))}
                </svg>
              )}
              <dt className="relative flex flex-wrap items-center gap-2 text-xs font-medium">
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-lg bg-current/10",
                    tone
                  )}
                >
                  <Icon aria-hidden className="size-4" />
                </span>
                {label}
              </dt>
              <dd className="relative mt-auto text-[clamp(0.875rem,11cqi,1.5rem)] font-semibold tracking-tight wrap-anywhere tabular-nums">
                {rupees(data[key])}
              </dd>
              {widths && (
                <div
                  aria-hidden
                  className={cn(
                    "h-1.5 overflow-hidden rounded-full",
                    featured ? "bg-indigo-400/20" : "bg-muted"
                  )}
                >
                  <div
                    className={cn("h-full rounded-full bg-current", tone)}
                    style={{ width: widths[index] }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </dl>
    </figure>
  );
}
