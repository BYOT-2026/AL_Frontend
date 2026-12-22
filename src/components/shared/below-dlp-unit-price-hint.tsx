import { cn } from "@/lib/utils";
import {
  belowDlpDisplayLabel,
  isUnitPriceBelowDlp,
} from "@/lib/pricing/is-below-dlp";
import { statusBadgeClass } from "@/lib/status-styles";

export type BelowDlpUnitPriceHintProps = {
  unitPrice: string;
  dlp: string | null | undefined;
  className?: string;
};

/** Warning-only badge when line unit price is under catalog DLP. */
export function BelowDlpUnitPriceHint({
  unitPrice,
  dlp,
  className,
}: BelowDlpUnitPriceHintProps) {
  if (!isUnitPriceBelowDlp(unitPrice, dlp)) {
    return null;
  }

  return (
    <span
      className={cn(
        statusBadgeClass("Below DLP", { tone: "warning" }),
        "mt-1 inline-flex max-w-full text-xs",
        className
      )}
    >
      {belowDlpDisplayLabel(dlp ?? "")}
    </span>
  );
}