export function billingLedgerRowVisible(entry: {
  entry_type: string;
  status: string;
}): boolean {
  if (entry.entry_type === "refund" || entry.entry_type === "credit_note") {
    return entry.status === "finalized";
  }
  return true;
}

const BILLING_LEDGER_TYPE_LABEL: Record<string, string> = {
  final_order: "Final Order",
  payment: "Received",
  refund: "Refund",
  credit_note: "Credit Note",
};

export function billingLedgerTypeLabel(entryType: string): string {
  return BILLING_LEDGER_TYPE_LABEL[entryType] ?? entryType.replaceAll("_", " ");
}
