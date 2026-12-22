export type PurchaseOrderLineWireFields = {
  itemId: string;
  poQty: string;
  requiredQty?: string;
  rate?: string;
  discountPct?: string;
  taxPct?: string;
  plant: string;
  /** Kept on draft rows for UI / future API fields; not sent until OpenAPI documents them. */
  queueKey?: string;
  purchaseListItemIds?: readonly string[];
};

/** JSON body for {@link PurchaseOrderLineRequest} — strict schema (no extra keys). */
export function purchaseOrderLineToWireBody(
  line: PurchaseOrderLineWireFields
): Record<string, unknown> {
  return {
    item_id: line.itemId,
    po_qty: line.poQty,
    required_qty: line.requiredQty ?? "0",
    rate: line.rate ?? "0",
    discount_pct: line.discountPct ?? "0",
    tax_pct: line.taxPct ?? "0",
    plant: line.plant,
  };
}