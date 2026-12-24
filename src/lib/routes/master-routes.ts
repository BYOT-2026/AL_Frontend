/** App routes for ERP master list screens (hyphenated module prefix, like Configuration). */

export const STOCK_ITEMS_ROUTE = "/stock-items";
export const STOCK_INVENTORY_ROUTE = "/stock-inventory";
export const STOCK_INVENTORY_ADJUSTMENTS_NEW_ROUTE = `${STOCK_INVENTORY_ROUTE}/adjustments/new`;
export const STOCK_INVENTORY_TRANSFERS_NEW_ROUTE = `${STOCK_INVENTORY_ROUTE}/transfers/new`;
export const STOCK_FACILITIES_ROUTE = "/stock-facilities";

export const CRM_MOCKS_ROUTE = "/crm-mocks";
export const CRM_LEADS_ROUTE = "/crm-leads";
export const CRM_ENQUIRIES_ROUTE = "/crm-enquiries";
export const OVERVIEW_DASHBOARD_ROUTE = "/overview-dashboard";
export const CRM_WORKFLOW_ROUTE = "/crm-workflow";
export const BUDGET_ALLOCATION_ROUTE = "/overview-budget-allocation";
/** Post-login landing. Workflow stays the homepage until that decision is revisited. */
export const POST_LOGIN_ROUTE = CRM_WORKFLOW_ROUTE;
export const CRM_ENQUIRIES_NEW_ROUTE = `${CRM_ENQUIRIES_ROUTE}/new`;

/** Bumps when opening a blank enquiry so `/new` does not restore a cached draft form. */
export const ENQUIRY_NEW_DRAFT_SESSION_QUERY = "draft";

export function crmEnquiriesNewDraftRoute(sessionId: string): string {
  const params = new URLSearchParams({
    [ENQUIRY_NEW_DRAFT_SESSION_QUERY]: sessionId,
  });
  return `${CRM_ENQUIRIES_NEW_ROUTE}?${params.toString()}`;
}

export function crmEnquiryDetailRoute(enquiryId: string): string {
  return `${CRM_ENQUIRIES_ROUTE}/${encodeURIComponent(enquiryId)}`;
}

export const SELLING_CUSTOMERS_ROUTE = "/selling-customers";
export const SELLING_QUOTATIONS_ROUTE = "/selling-quotations";
export const SELLING_QUOTATIONS_NEW_ROUTE = `${SELLING_QUOTATIONS_ROUTE}/new`;

export function sellingQuotationDetailRoute(quotationId: string): string {
  return `${SELLING_QUOTATIONS_ROUTE}/${encodeURIComponent(quotationId)}`;
}

export const SELLING_SALES_ORDERS_ROUTE = "/selling-sales-orders";
export const SELLING_SALES_ORDERS_NEW_ROUTE = `${SELLING_SALES_ORDERS_ROUTE}/new`;

export function sellingSalesOrderDetailRoute(salesOrderId: string): string {
  return `${SELLING_SALES_ORDERS_ROUTE}/${encodeURIComponent(salesOrderId)}`;
}

export const SELLING_FINAL_ORDERS_ROUTE = "/selling-final-orders";

export function sellingFinalOrderDetailRoute(finalOrderId: string): string {
  return `${SELLING_FINAL_ORDERS_ROUTE}/${encodeURIComponent(finalOrderId)}`;
}

export const BUYING_PURCHASE_LIST_ROUTE = "/buying-purchase-list";

/** Submitted tab filtered to a purchase-list batch number. */
export function buyingPurchaseListSubmittedBatchRoute(batchNo: string): string {
  const params = new URLSearchParams({ tab: "submitted" });
  const q = batchNo.trim();
  if (q) params.set("q", q);
  return `${BUYING_PURCHASE_LIST_ROUTE}?${params.toString()}`;
}
export const BUYING_PURCHASE_ORDERS_ROUTE = "/buying-purchase-orders";
export const BUYING_PURCHASE_ORDERS_NEW_ROUTE = `${BUYING_PURCHASE_ORDERS_ROUTE}/new`;

export function buyingPurchaseOrderDetailRoute(
  purchaseOrderId: string
): string {
  return `${BUYING_PURCHASE_ORDERS_ROUTE}/${encodeURIComponent(purchaseOrderId)}`;
}

export const BUYING_SUPPLIERS_ROUTE = "/buying-suppliers";
export const BUYING_GRNS_ROUTE = "/buying-grns";
export const BUYING_GRNS_NEW_ROUTE = `${BUYING_GRNS_ROUTE}/new`;

export function buyingGrnDetailRoute(grnId: string): string {
  return `${BUYING_GRNS_ROUTE}/${grnId}`;
}

export const MASTER_APP_ROUTES = [
  STOCK_ITEMS_ROUTE,
  STOCK_INVENTORY_ROUTE,
  STOCK_FACILITIES_ROUTE,
  CRM_MOCKS_ROUTE,
  CRM_LEADS_ROUTE,
  CRM_ENQUIRIES_ROUTE,
  OVERVIEW_DASHBOARD_ROUTE,
  CRM_WORKFLOW_ROUTE,
  BUDGET_ALLOCATION_ROUTE,
  SELLING_CUSTOMERS_ROUTE,
  SELLING_QUOTATIONS_ROUTE,
  SELLING_SALES_ORDERS_ROUTE,
  BUYING_PURCHASE_LIST_ROUTE,
  BUYING_PURCHASE_ORDERS_ROUTE,
  BUYING_SUPPLIERS_ROUTE,
  BUYING_GRNS_ROUTE,
] as const;

export type MasterAppRoute = (typeof MASTER_APP_ROUTES)[number];

export type MasterModuleNavId =
  "overview" | "crm" | "buying" | "selling" | "stock";

export function isMasterAppRoute(pathname: string): boolean {
  return MASTER_APP_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

/** Main-rail highlight for master (and future module) screens. */
export function masterModuleNavIdForPath(
  pathname: string
): MasterModuleNavId | undefined {
  if (
    pathname === STOCK_ITEMS_ROUTE ||
    pathname.startsWith(`${STOCK_ITEMS_ROUTE}/`) ||
    pathname === STOCK_INVENTORY_ROUTE ||
    pathname.startsWith(`${STOCK_INVENTORY_ROUTE}/`) ||
    pathname === STOCK_FACILITIES_ROUTE ||
    pathname.startsWith(`${STOCK_FACILITIES_ROUTE}/`)
  ) {
    return "stock";
  }
  if (
    pathname === OVERVIEW_DASHBOARD_ROUTE ||
    pathname.startsWith(`${OVERVIEW_DASHBOARD_ROUTE}/`) ||
    pathname === BUDGET_ALLOCATION_ROUTE ||
    pathname.startsWith(`${BUDGET_ALLOCATION_ROUTE}/`) ||
    pathname === CRM_WORKFLOW_ROUTE ||
    pathname.startsWith(`${CRM_WORKFLOW_ROUTE}/`)
  ) {
    return "overview";
  }
  if (
    pathname === CRM_MOCKS_ROUTE ||
    pathname.startsWith(`${CRM_MOCKS_ROUTE}/`) ||
    pathname === CRM_LEADS_ROUTE ||
    pathname.startsWith(`${CRM_LEADS_ROUTE}/`) ||
    pathname === CRM_ENQUIRIES_ROUTE ||
    pathname.startsWith(`${CRM_ENQUIRIES_ROUTE}/`)
  ) {
    return "crm";
  }
  if (
    pathname === SELLING_CUSTOMERS_ROUTE ||
    pathname.startsWith(`${SELLING_CUSTOMERS_ROUTE}/`) ||
    pathname === SELLING_QUOTATIONS_ROUTE ||
    pathname.startsWith(`${SELLING_QUOTATIONS_ROUTE}/`) ||
    pathname === SELLING_SALES_ORDERS_ROUTE ||
    pathname.startsWith(`${SELLING_SALES_ORDERS_ROUTE}/`) ||
    pathname === SELLING_FINAL_ORDERS_ROUTE ||
    pathname.startsWith(`${SELLING_FINAL_ORDERS_ROUTE}/`)
  ) {
    return "selling";
  }
  if (
    pathname === BUYING_SUPPLIERS_ROUTE ||
    pathname.startsWith(`${BUYING_SUPPLIERS_ROUTE}/`) ||
    pathname === BUYING_GRNS_ROUTE ||
    pathname.startsWith(`${BUYING_GRNS_ROUTE}/`) ||
    pathname === BUYING_PURCHASE_LIST_ROUTE ||
    pathname.startsWith(`${BUYING_PURCHASE_LIST_ROUTE}/`) ||
    pathname === BUYING_PURCHASE_ORDERS_ROUTE ||
    pathname.startsWith(`${BUYING_PURCHASE_ORDERS_ROUTE}/`)
  ) {
    return "buying";
  }
  return undefined;
}
