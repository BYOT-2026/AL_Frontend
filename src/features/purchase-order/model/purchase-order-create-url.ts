import { BUYING_PURCHASE_ORDERS_NEW_ROUTE } from "@/lib/routes/master-routes";

export function parsePurchaseOrderCreateQueueKeys(
  searchParams: URLSearchParams
): string[] {
  return searchParams.getAll("queue").filter((key) => key.trim() !== "");
}

export function buyingPurchaseOrderNewRoute(queueKeys?: string[]): string {
  if (!queueKeys?.length) {
    return BUYING_PURCHASE_ORDERS_NEW_ROUTE;
  }
  const params = new URLSearchParams();
  for (const key of queueKeys) {
    params.append("queue", key);
  }
  return `${BUYING_PURCHASE_ORDERS_NEW_ROUTE}?${params.toString()}`;
}