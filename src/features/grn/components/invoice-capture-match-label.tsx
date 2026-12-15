import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

export function InvoiceCaptureMatchLabel({
  label,
  matchStatus,
  detail,
  detailClassName,
  compact = false,
  className,
}: {
  label: string;
  matchStatus: "matched" | "unmatched";
  detail?: string;
  detailClassName?: string;
  compact?: boolean;
  className?: string;
}) {
  const badge = (
    <StatusBadge
      status={matchStatus === "matched" ? "Matched" : "Unmatched"}
      tone={matchStatus === "matched" ? "success" : "warning"}
      compact
    />
  );

  if (compact) {
    return (
      <div className={cn("min-w-0", className)}>
        <p className="flex flex-wrap items-center gap-2 text-sm leading-snug">
          <span className="font-medium">{label}</span>
          {badge}
        </p>
        {detail ? (
          <p
            className={cn(
              "text-muted-foreground mt-0.5 text-xs",
              detailClassName
            )}
          >
            {detail}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium leading-snug">{label}</span>
        {badge}
      </div>
      {detail ? (
        <p className="text-muted-foreground text-xs">{detail}</p>
      ) : null}
    </div>
  );
}