import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import type { SalesCartSummary } from "@/features/sales-order/model/sales-cart";

const amountLabels = [
  ["Sale Order Value", "sales_order_value"],
  ["Issued Value", "issued_value"],
  ["Final Order Value", "final_order_value"],
  ["Payment Received", "payment_received"],
  ["Final Order Outstanding", "final_order_outstanding"],
] as const;
const progressLabels = [
  ["Fulfilment", "fulfilment_progress"],
  ["Final Orders", "billing_progress"],
  ["Collection", "collection_progress"],
] as const;

export function SalesCartSummaryView({
  summary,
}: {
  summary: SalesCartSummary;
}) {
  return (
    <section
      className="border-border/60 bg-background/35 space-y-4 rounded-lg border px-6 py-4 backdrop-blur-md"
      aria-label="Sales Cart summary"
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {amountLabels.map(([label, field]) => (
          <div key={field}>
            <p className="text-muted-foreground text-xs tracking-wide uppercase">
              {label}
            </p>
            <p className="text-lg font-semibold tracking-tight break-words tabular-nums">
              {formatSalesMoney(summary[field])}
            </p>
          </div>
        ))}
      </div>
      <div className="border-border/60 grid gap-4 border-t pt-3 sm:grid-cols-3">
        {progressLabels.map(([label, field]) => (
          <Progress
            key={field}
            value={Number(summary[field])}
            aria-label={label}
            className="gap-1 [&_[data-slot=progress-indicator]]:bg-[var(--status-success-fg)] dark:[&_[data-slot=progress-indicator]]:bg-[var(--status-success-fg-dark)] [&_[data-slot=progress-track]]:h-1.5"
          >
            <ProgressLabel className="text-muted-foreground text-xs">
              {label}
            </ProgressLabel>
            <ProgressValue className="text-xs">
              {() => `${summary[field]}%`}
            </ProgressValue>
          </Progress>
        ))}
      </div>
    </section>
  );
}
