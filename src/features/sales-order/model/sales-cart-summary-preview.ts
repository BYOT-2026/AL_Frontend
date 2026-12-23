import type { SalesCartSummary } from "@/features/sales-order/model/sales-cart";
import type { SalesOrderLineDraft } from "@/features/sales-order/model/sales-order-line-draft";
import { salesOrderLineAmountPreview } from "@/features/sales-order/model/sales-order-line-amount-preview";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";

export type SalesCartSummaryPreviewNewLine = {
  itemId: string;
  orderedQty: string;
  unitPrice: string;
};

const PAISE_PER_RUPEE = BigInt(100);

function moneyWireToPaise(wire: string): bigint | null {
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(wire.trim());
  if (!match) return null;
  const sign = match[1] === "-" ? BigInt(-1) : BigInt(1);
  const whole = BigInt(match[2]);
  const fraction = (match[3] ?? "0").padEnd(2, "0").slice(0, 2);
  return sign * (whole * PAISE_PER_RUPEE + BigInt(fraction));
}

function paiseToMoneyWire(paise: bigint): string {
  const negative = paise < BigInt(0);
  const absolute = negative ? -paise : paise;
  const whole = absolute / PAISE_PER_RUPEE;
  const fraction = (absolute % PAISE_PER_RUPEE).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${whole}.${fraction}`;
}

function sumMoneyWire(values: readonly string[]): string {
  let total = BigInt(0);
  for (const value of values) {
    const paise = moneyWireToPaise(value);
    if (paise !== null) total += paise;
  }
  return paiseToMoneyWire(total);
}

/** Wire-format line total (2 d.p.) for qty × unit price, matching amount column preview rules. */
export function salesOrderLineTotalWire(
  orderedQty: string,
  unitPrice: string
): string | null {
  const display = salesOrderLineAmountPreview(orderedQty, unitPrice);
  if (display === "—") return null;
  const digits = display.replace(/[₹,]/g, "");
  const paise = moneyWireToPaise(digits);
  return paise === null ? null : paiseToMoneyWire(paise);
}

/** Progress % with two decimal places, same shape as API summary fields. */
function ratioPercentWire(
  numeratorWire: string,
  denominatorWire: string
): string {
  const numerator = moneyWireToPaise(numeratorWire);
  const denominator = moneyWireToPaise(denominatorWire);
  if (
    numerator === null ||
    denominator === null ||
    denominator === BigInt(0) ||
    numerator < BigInt(0)
  ) {
    return "0.00";
  }
  const percentTimes100 = (numerator * BigInt(10000)) / denominator;
  const whole = percentTimes100 / BigInt(100);
  const fraction = (percentTimes100 % BigInt(100)).toString().padStart(2, "0");
  return `${whole}.${fraction}`;
}

/**
 * Recomputes sales-order value and progress bars while line drafts change.
 * Issued, final order, payment, and outstanding stay server values until save/refetch.
 */
export function salesCartSummaryPreview(params: {
  base: SalesCartSummary;
  detail: SalesOrderDetail;
  drafts: Record<string, SalesOrderLineDraft>;
  removedIds: readonly string[];
  newLines: readonly SalesCartSummaryPreviewNewLine[];
}): SalesCartSummary {
  const { base, detail, drafts, removedIds, newLines } = params;
  const removed = new Set(removedIds);
  const lineTotals: string[] = [];

  for (const line of detail.lines) {
    if (removed.has(line.id)) continue;
    const draft = drafts[line.id];
    const wire =
      draft !== undefined
        ? salesOrderLineTotalWire(draft.orderedQty, draft.unitPrice)
        : null;
    lineTotals.push(wire ?? line.lineTotal);
  }

  for (const row of newLines) {
    const wire = salesOrderLineTotalWire(row.orderedQty, row.unitPrice);
    if (wire !== null && row.itemId.trim() !== "") lineTotals.push(wire);
  }

  const sales_order_value = sumMoneyWire(lineTotals);

  return {
    ...base,
    sales_order_value,
    fulfilment_progress: ratioPercentWire(base.issued_value, sales_order_value),
    billing_progress: ratioPercentWire(
      base.final_order_value,
      sales_order_value
    ),
  };
}

export function salesCartSummaryFromDraftRows(
  rows: readonly SalesCartSummaryPreviewNewLine[]
): SalesCartSummary {
  const lineTotals: string[] = [];
  for (const row of rows) {
    const wire = salesOrderLineTotalWire(row.orderedQty, row.unitPrice);
    if (wire !== null && row.itemId.trim() !== "") lineTotals.push(wire);
  }
  return {
    sales_order_value: sumMoneyWire(lineTotals),
    issued_value: "0.00",
    final_order_value: "0.00",
    payment_received: "0.00",
    final_order_outstanding: "0.00",
    fulfilment_progress: "0.00",
    billing_progress: "0.00",
    collection_progress: "0.00",
  };
}

export function salesCartSummaryNeedsPreview(
  detail: SalesOrderDetail,
  drafts: Record<string, SalesOrderLineDraft>,
  removedIds: readonly string[],
  newLines: readonly SalesCartSummaryPreviewNewLine[]
): boolean {
  if (removedIds.length > 0) return true;
  if (
    newLines.some(
      (row) =>
        row.itemId.trim() !== "" &&
        salesOrderLineTotalWire(row.orderedQty, row.unitPrice) !== null
    )
  ) {
    return true;
  }
  return detail.lines.some((line) => {
    const draft = drafts[line.id];
    if (!draft) return false;
    return (
      draft.orderedQty.trim() !==
        formatInventoryQtyForFormInput(line.orderedQty) ||
      draft.unitPrice.trim() !== line.unitPrice.trim()
    );
  });
}
