import { InvoiceCaptureMatchLabel } from "@/features/grn/components/invoice-capture-match-label";
import { cn } from "@/lib/utils";

const CAPTURE_STRIP_TONE = {
  unmatched:
    "border-[color-mix(in_oklab,var(--status-warning-border-dark)_35%,transparent)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] dark:border-[color-mix(in_oklab,var(--status-warning-border-dark)_40%,transparent)] dark:bg-[var(--status-warning-bg-dark)] dark:text-[var(--status-warning-fg-dark)]",
  matched:
    "border-[color-mix(in_oklab,var(--status-success-border-dark)_35%,transparent)] bg-[var(--status-success-bg)] text-[var(--status-success-fg)] dark:border-[color-mix(in_oklab,var(--status-success-border-dark)_40%,transparent)] dark:bg-[var(--status-success-bg-dark)] dark:text-[var(--status-success-fg-dark)]",
} as const;

export function GrnInvoiceCaptureSummaryStrip({
  label,
  matchStatus,
  detail,
  invoiceQty,
  className,
}: {
  label: string;
  matchStatus: "matched" | "unmatched";
  detail?: string;
  invoiceQty?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 rounded-md border px-3 py-2",
        CAPTURE_STRIP_TONE[matchStatus],
        className
      )}
    >
      <InvoiceCaptureMatchLabel
        className="min-w-0 flex-1"
        label={label}
        matchStatus={matchStatus}
        detail={detail}
        detailClassName="opacity-85"
        compact
      />
      {invoiceQty ? (
        <div className="shrink-0 text-right">
          <p className="text-xs opacity-85">Extracted Qty</p>
          <p className="text-sm font-medium tabular-nums">{invoiceQty}</p>
        </div>
      ) : null}
    </div>
  );
}