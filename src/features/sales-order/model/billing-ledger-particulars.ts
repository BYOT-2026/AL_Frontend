export function billingLedgerParticulars(entry: {
  entry_type: string;
  particulars: string;
}): string {
  const raw = entry.particulars.trim();
  if (entry.entry_type !== "final_order") return raw;
  if (/^final order\b/i.test(raw)) return raw;
  const parts = raw
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");
  if (parts.length === 0) return raw;
  const salesOrderNumber = parts[0].toUpperCase();
  const slipNumbers = parts.slice(1).map((part) => part.toUpperCase());
  if (slipNumbers.length === 0) {
    return `Final Order for ${salesOrderNumber}`;
  }
  return `Final Order from ${slipNumbers.join(", ")} of ${salesOrderNumber}`;
}
