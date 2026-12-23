import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";
import {
  inventoryQtyDelta,
  isNegativeInventoryQty,
  isPositiveInventoryQty,
} from "@/lib/inventory/inventory-qty-math";

export type SalesOrderOrderedQtyCommitment = {
  issuedQty: string;
  billedQty?: string;
};

function qtyOrZero(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? "0" : trimmed;
}

function qtyIsLessThan(left: string, right: string): boolean {
  const delta = inventoryQtyDelta(left, right);
  return delta !== null && isNegativeInventoryQty(delta);
}

export function salesOrderOrderedQtyFloor(
  commitment: SalesOrderOrderedQtyCommitment
): string {
  const issued = qtyOrZero(commitment.issuedQty);
  const billed = qtyOrZero(commitment.billedQty);
  const floor = qtyIsLessThan(issued, billed) ? billed : issued;
  return formatInventoryQtyForFormInput(floor);
}

export function salesOrderOrderedQtyBelowFloorMessage(
  orderedQty: string,
  commitment: SalesOrderOrderedQtyCommitment
): string | null {
  if (!isPositiveInventoryQty(orderedQty)) return null;
  const issued = qtyOrZero(commitment.issuedQty);
  const billed = qtyOrZero(commitment.billedQty);
  if (qtyIsLessThan(orderedQty, issued)) {
    return "Below issued qty";
  }
  if (qtyIsLessThan(orderedQty, billed)) {
    return "Below billed qty";
  }
  return null;
}
