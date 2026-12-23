import type { FinalOrderDetail } from "@/features/sales-order/model/sales-fulfillment";

type BillingLine = FinalOrderDetail["billing_lines"][number];
type SourceLine = FinalOrderDetail["lines"][number];

export function finalOrderBillingLineGstRate(
  billingLine: BillingLine,
  sourceLines: readonly SourceLine[]
): string | null {
  const rates = new Set<string>();
  for (const sourceId of billingLine.source_line_ids) {
    const source = sourceLines.find((line) => line.id === sourceId);
    const rate = source?.tax_rate?.trim();
    if (rate) rates.add(rate);
  }
  if (rates.size !== 1) return null;
  return [...rates][0] ?? null;
}
