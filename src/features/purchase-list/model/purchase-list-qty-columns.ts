/** Shared quantity column chrome for purchase list and purchase queue tables. */
export const PURCHASE_QTY_TABLE_HEAD_CLASS = "w-24 text-center";

export const PURCHASE_QTY_TABLE_CELL_CLASS = "text-center tabular-nums";

/** Plant, created by, required by, item status — centered like qty columns. */
export const PURCHASE_LIST_META_TABLE_HEAD_CLASS = "text-center";

export const PURCHASE_LIST_META_TABLE_CELL_CLASS = "text-center";

export const purchaseQtyColumnLabels = {
  /** Editable / submitted purchase list (`required_qty` shortage display). */
  shortage: "Shortage",
  /** Purchase queue aggregate required qty. */
  required: "Required",
  /** `requested_qty` on list and queue. */
  request: "Request",
  allocated: "Allocated",
  pending: "Pending",
} as const;

export type PurchaseQtyColumnLabelKey = keyof typeof purchaseQtyColumnLabels;

export function purchaseQtyColumnLabel(key: PurchaseQtyColumnLabelKey): string {
  return purchaseQtyColumnLabels[key];
}