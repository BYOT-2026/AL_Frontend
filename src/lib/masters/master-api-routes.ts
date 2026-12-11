import type { MasterAppRoute } from "@/lib/routes/master-routes";
import {
  BUYING_SUPPLIERS_ROUTE,
  CRM_LEADS_ROUTE,
  CRM_MOCKS_ROUTE,
  SELLING_CUSTOMERS_ROUTE,
  STOCK_ITEMS_ROUTE,
} from "@/lib/routes/master-routes";

/**
 * OpenAPI-backed HTTP paths for master data (Arkah `openapi.json`).
 * Customers and suppliers are implemented in their features; paths match here.
 */

export const ITEM_ENDPOINTS = {
  list: "/api/v1/items",
  search: "/api/v1/items/search",
  byId: (itemId: string) =>
    `/api/v1/items/${encodeURIComponent(itemId)}`,
} as const;

/** API name: temp-items — product UI label: Mocks (`/crm-mocks`). */
export const TEMP_ITEM_ENDPOINTS = {
  list: "/api/v1/temp-items",
  byId: (tempItemId: string) =>
    `/api/v1/temp-items/${encodeURIComponent(tempItemId)}`,
} as const;

export const LEAD_ENDPOINTS = {
  list: "/api/v1/leads",
  byId: (leadId: string) => `/api/v1/leads/${encodeURIComponent(leadId)}`,
} as const;

export const CUSTOMER_API_LIST = "/api/v1/customers" as const;
export const SUPPLIER_API_LIST = "/api/v1/suppliers" as const;

export type MasterScreenApiBinding = {
  /** TanStack Query / feature module key. */
  queryModule: string;
  listPath: string;
  searchPath?: string;
  /**
   * Shown in placeholders and docs — temp-items are "Mocks" in the CRM module.
   */
  apiResourceLabel: string;
};

export const MASTER_SCREEN_API: Record<
  Extract<
    MasterAppRoute,
    | typeof STOCK_ITEMS_ROUTE
    | typeof CRM_MOCKS_ROUTE
    | typeof CRM_LEADS_ROUTE
    | typeof SELLING_CUSTOMERS_ROUTE
    | typeof BUYING_SUPPLIERS_ROUTE
  >,
  MasterScreenApiBinding
> = {
  [STOCK_ITEMS_ROUTE]: {
    queryModule: "items",
    listPath: ITEM_ENDPOINTS.list,
    searchPath: ITEM_ENDPOINTS.search,
    apiResourceLabel: "items",
  },
  [CRM_MOCKS_ROUTE]: {
    queryModule: "temp-items",
    listPath: TEMP_ITEM_ENDPOINTS.list,
    apiResourceLabel: "temp-items (Mocks)",
  },
  [CRM_LEADS_ROUTE]: {
    queryModule: "leads",
    listPath: LEAD_ENDPOINTS.list,
    apiResourceLabel: "leads",
  },
  [SELLING_CUSTOMERS_ROUTE]: {
    queryModule: "customers",
    listPath: CUSTOMER_API_LIST,
    searchPath: "/api/v1/customers/search",
    apiResourceLabel: "customers",
  },
  [BUYING_SUPPLIERS_ROUTE]: {
    queryModule: "suppliers",
    listPath: SUPPLIER_API_LIST,
    apiResourceLabel: "suppliers",
  },
};

export function masterScreenApiForRoute(
  route: MasterAppRoute
): MasterScreenApiBinding | undefined {
  return MASTER_SCREEN_API[route as keyof typeof MASTER_SCREEN_API];
}