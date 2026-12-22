import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";

/** Display-only line amount while the user edits qty or unit price (server total unchanged until save). */
export function salesOrderLineAmountPreview(
  orderedQty: string,
  unitPrice: string
): string {
  const qtyTrim = orderedQty.trim();
  const priceTrim = unitPrice.trim();
  if (qtyTrim === "" || priceTrim === "") return "—";
  if (!/^-?\d+(\.\d+)?$/.test(qtyTrim) || !/^-?\d+(\.\d+)?$/.test(priceTrim)) {
    return "—";
  }
  const product = Number(qtyTrim) * Number(priceTrim);
  if (!Number.isFinite(product)) return "—";
  return formatSalesMoney(product.toFixed(2));
}