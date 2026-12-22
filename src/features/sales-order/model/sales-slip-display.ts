import type { SlipDetail } from "@/features/sales-order/model/sales-fulfillment";
import {
  SLIP_KIND_BADGE_CLASS,
  SLIP_KIND_CARD_CLASS,
  type SlipKindVisual,
} from "@/lib/status-styles";

export type SalesSlipKind = SlipDetail["kind"];

/** Demo labels: "DC Slip", "Sample Slip", "Regular Slip". */
export const SALES_SLIP_KIND_LABEL: Record<SalesSlipKind, string> = {
  dc: "DC Slip",
  sample: "Sample Slip",
  regular: "Regular Slip",
};

export function salesSlipKindLabel(kind: SalesSlipKind): string {
  return SALES_SLIP_KIND_LABEL[kind];
}

export function salesSlipKindCardClass(kind: SalesSlipKind): string {
  return SLIP_KIND_CARD_CLASS[kind];
}

export function salesSlipKindBadgeClass(
  kind: Extract<SalesSlipKind, SlipKindVisual>
): string {
  return SLIP_KIND_BADGE_CLASS[kind];
}

export function salesSlipStatusLabel(status: SlipDetail["status"]): string {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Quantity ledger Type column — matches demo reference wording. */
export const QUANTITY_LEDGER_ENTRY_LABEL: Record<string, string> = {
  dc: "DC",
  sample: "Sample",
  final_order: "Final Order",
  material_return: "Material Return",
  sales_return: "Sales Return",
};

export function quantityLedgerEntryLabel(entryType: string): string {
  return QUANTITY_LEDGER_ENTRY_LABEL[entryType] ?? entryType.replaceAll("_", " ");
}

export function quantityLedgerEntryBadgeClass(entryType: string): string {
  if (entryType === "dc" || entryType === "sample") {
    return salesSlipKindBadgeClass(entryType);
  }
  return "rounded-full border-0 bg-[var(--status-muted-bg)] px-2.5 py-0.5 font-medium text-[var(--status-muted-fg)] dark:bg-[var(--status-muted-bg-dark)] dark:text-[var(--status-muted-fg-dark)]";
}