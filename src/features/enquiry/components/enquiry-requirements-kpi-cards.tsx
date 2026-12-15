import type { EnquiryRequirementQtySummary } from "@/features/enquiry/model/enquiry-requirement-qty-summary";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { cn } from "@/lib/utils";

function formatKpiQty(value: string): string {
  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "0") return "0";
  return formatInventoryQtyForDisplay(trimmed);
}

function formatKpiCount(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  return String(Math.floor(value));
}

type KpiTone = "default" | "danger" | "info" | "plain" | "success" | "warning";

const KPI_TONE_CLASS: Record<KpiTone, string> = {
  default: "",
  plain: "border-border/80 bg-background",
  danger:
    "border-[color-mix(in_oklab,var(--status-danger-border-dark)_35%,transparent)] bg-[var(--status-danger-bg)] dark:bg-[var(--status-danger-bg-dark)]",
  info: "border-[color-mix(in_oklab,var(--status-info-border-dark)_35%,transparent)] bg-[var(--status-info-bg)] dark:bg-[var(--status-info-bg-dark)]",
  success:
    "border-[color-mix(in_oklab,var(--status-success-border-dark)_35%,transparent)] bg-[var(--status-success-bg)] dark:bg-[var(--status-success-bg-dark)]",
  warning:
    "border-[color-mix(in_oklab,var(--status-warning-border-dark)_35%,transparent)] bg-[var(--status-warning-bg)] dark:bg-[var(--status-warning-bg-dark)]",
};

function KpiCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: KpiTone;
}) {
  return (
    <div
      className={cn(
        "border-border/60 flex min-w-0 flex-col gap-0.5 rounded-lg border px-2 py-2 md:px-3 md:py-2.5",
        KPI_TONE_CLASS[tone]
      )}
    >
      <p className="text-muted-foreground text-[11px] font-medium leading-tight md:text-xs">
        {label}
      </p>
      <p
        className={cn(
          "text-foreground text-base font-semibold tabular-nums tracking-tight md:text-lg",
          tone === "danger" &&
            "text-[var(--status-danger-fg)] dark:text-[var(--status-danger-fg-dark)]",
          tone === "info" &&
            "text-[var(--status-info-fg)] dark:text-[var(--status-info-fg-dark)]",
          tone === "warning" &&
            "text-[var(--status-warning-fg)] dark:text-[var(--status-warning-fg-dark)]",
          tone === "success" &&
            "text-[var(--status-success-fg)] dark:text-[var(--status-success-fg-dark)]"
        )}
      >
        {value}
      </p>
    </div>
  );
}

export function EnquiryRequirementsKpiCards({
  summary,
  className,
  showCaptureKpis = true,
}: {
  summary: EnquiryRequirementQtySummary;
  className?: string;
  showCaptureKpis?: boolean;
}) {
  if (!showCaptureKpis) {
    return (
      <div
        className={cn("grid w-full grid-cols-2 gap-2 md:max-w-md md:gap-3", className)}
        aria-label="Enquiry line summary"
      >
        <KpiCard
          label="Total Items"
          value={formatKpiCount(summary.totalItemCount)}
          tone="info"
        />
        <KpiCard
          label="Qty"
          value={formatKpiQty(summary.requirementQty)}
          tone="info"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid w-full grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 xl:grid-cols-6",
        className
      )}
      aria-label="Requirements capture summary"
    >
      <KpiCard
        label="Total Items"
        value={formatKpiCount(summary.totalItemCount)}
        tone="info"
      />
      <KpiCard
        label="Matched Items"
        value={formatKpiCount(summary.matchedItemCount)}
        tone="success"
      />
      <KpiCard
        label="Unmatched Items"
        value={formatKpiCount(summary.unmatchedItemCount)}
        tone="warning"
      />
      <KpiCard
        label="Extracted Qty"
        value={formatKpiQty(summary.extractedQty)}
        tone="plain"
      />
      <KpiCard
        label="Qty"
        value={formatKpiQty(summary.requirementQty)}
        tone="info"
      />
      <KpiCard
        label="Excluded Qty"
        value={formatKpiQty(summary.excludedQty)}
        tone="danger"
      />
    </div>
  );
}