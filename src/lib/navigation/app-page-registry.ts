import {
  CONFIGURATION_ROLES_ROUTE,
  CONFIGURATION_SETTINGS_ROUTE,
  CONFIGURATION_USERS_ROUTE,
} from "@/lib/routes/configuration-routes";
import {
  BUYING_GRNS_ROUTE,
  BUYING_PURCHASE_LIST_ROUTE,
  BUYING_PURCHASE_ORDERS_ROUTE,
  BUYING_SUPPLIERS_ROUTE,
  BUDGET_ALLOCATION_ROUTE,
  CRM_ENQUIRIES_ROUTE,
  CRM_LEADS_ROUTE,
  CRM_MOCKS_ROUTE,
  OVERVIEW_DASHBOARD_ROUTE,
  CRM_WORKFLOW_ROUTE,
  SELLING_CUSTOMERS_ROUTE,
  SELLING_QUOTATIONS_ROUTE,
  SELLING_SALES_ORDERS_ROUTE,
  SELLING_FINAL_ORDERS_ROUTE,
  STOCK_FACILITIES_ROUTE,
  STOCK_INVENTORY_ROUTE,
  STOCK_ITEMS_ROUTE,
} from "@/lib/routes/master-routes";
import type { PermissionKey } from "@/lib/permissions";

/**
 * Single source of truth for in-app pages shown in global search (and future nav).
 * Add a row here when you add a new authenticated `(app)` route.
 */
export type AppPageRegistryEntry = {
  id: string;
  label: string;
  href: string;
  group: string;
  keywords?: readonly string[];
  permission?: PermissionKey;
};

/** Display path in global search and the app header, e.g. `Configuration / Settings`. */
export function formatAppPagePath(page: AppPageRegistryEntry): string {
  return `${page.group} / ${page.label}`;
}

export function headerTitleForPathname(pathname: string): string | null {
  const path = pathname.split("?")[0]?.split("#")[0] ?? pathname;
  const page = APP_PAGE_REGISTRY.find(
    (entry) => path === entry.href || path.startsWith(`${entry.href}/`)
  );
  return page ? formatAppPagePath(page) : null;
}

export const APP_PAGE_REGISTRY: readonly AppPageRegistryEntry[] = [
  {
    id: "overview",
    label: "Dashboard",
    href: OVERVIEW_DASHBOARD_ROUTE,
    group: "Overview",
    keywords: ["dashboard", "overview", "home"],
    permission: "dashboard.view",
  },
  {
    id: "budget-allocation",
    label: "Budget Allocation",
    href: BUDGET_ALLOCATION_ROUTE,
    group: "Overview",
    keywords: ["budget", "expense", "allocation"],
  },
  {
    id: "overview-workflow",
    label: "Workflow",
    href: CRM_WORKFLOW_ROUTE,
    group: "Overview",
    keywords: ["kanban", "pipeline", "workflow"],
  },
  {
    id: "profile",
    label: "Profile",
    href: "/profile",
    group: "Account",
    keywords: ["account", "user"],
  },
  {
    id: "crm-mocks",
    label: "Mocks",
    href: CRM_MOCKS_ROUTE,
    group: "CRM",
    keywords: ["temp items", "catalog"],
  },
  {
    id: "crm-leads",
    label: "Leads",
    href: CRM_LEADS_ROUTE,
    group: "CRM",
    keywords: ["prospects", "pipeline", "sales"],
  },
  {
    id: "crm-enquiries",
    label: "Enquiry",
    href: CRM_ENQUIRIES_ROUTE,
    group: "CRM",
    keywords: ["enquiry", "requirements", "sales pipeline"],
  },
  {
    id: "buying-suppliers",
    label: "Suppliers",
    href: BUYING_SUPPLIERS_ROUTE,
    group: "Buying",
    keywords: ["vendors", "purchase", "buying"],
    permission: "suppliers.manage",
  },
  {
    id: "buying-grns",
    label: "GRN",
    href: BUYING_GRNS_ROUTE,
    group: "Buying",
    keywords: ["goods receipt", "grn", "receiving", "purchase"],
    permission: "grn.manage",
  },
  {
    id: "buying-purchase-list",
    label: "Purchase List",
    href: BUYING_PURCHASE_LIST_ROUTE,
    group: "Buying",
    keywords: ["purchase list", "procurement", "buying", "queue"],
    permission: "purchase_list.manage",
  },
  {
    id: "buying-purchase-orders",
    label: "Purchase Order",
    href: BUYING_PURCHASE_ORDERS_ROUTE,
    group: "Buying",
    keywords: ["purchase order", "po", "buying", "procurement"],
    permission: "purchase_order.manage",
  },
  {
    id: "selling-customers",
    label: "Customers",
    href: SELLING_CUSTOMERS_ROUTE,
    group: "Selling",
    keywords: ["clients", "accounts", "selling"],
  },
  {
    id: "selling-quotations",
    label: "Sales Quotation",
    href: SELLING_QUOTATIONS_ROUTE,
    group: "Selling",
    keywords: ["quotation", "quote", "qtn", "selling"],
  },
  {
    id: "selling-sales-orders",
    label: "Sales Order",
    href: SELLING_SALES_ORDERS_ROUTE,
    group: "Selling",
    keywords: ["sales order", "so", "order", "selling"],
  },
  {
    id: "selling-final-orders",
    label: "Final Order",
    href: SELLING_FINAL_ORDERS_ROUTE,
    group: "Selling",
    keywords: ["final order", "invoice", "tally", "selling"],
  },
  {
    id: "stock-inventory",
    label: "Inventory",
    href: STOCK_INVENTORY_ROUTE,
    group: "Stock",
    keywords: ["on hand", "warehouse", "store", "quantity"],
  },
  {
    id: "stock-items",
    label: "Items",
    href: STOCK_ITEMS_ROUTE,
    group: "Stock",
    keywords: ["products", "sku", "catalog"],
  },
  {
    id: "stock-facilities",
    label: "Facilities",
    href: STOCK_FACILITIES_ROUTE,
    group: "Stock",
    keywords: ["warehouse", "location", "godown"],
    permission: "facilities.manage",
  },
  {
    id: "configuration-settings",
    label: "Settings",
    href: CONFIGURATION_SETTINGS_ROUTE,
    group: "Configuration",
    keywords: ["preferences", "company", "configuration"],
  },
  {
    id: "configuration-roles",
    label: "Roles",
    href: CONFIGURATION_ROLES_ROUTE,
    group: "Configuration",
    keywords: ["permissions", "access", "configuration"],
    permission: "roles.manage",
  },
  {
    id: "configuration-users",
    label: "Users",
    href: CONFIGURATION_USERS_ROUTE,
    group: "Configuration",
    keywords: ["people", "team", "iam", "configuration"],
    permission: "users.manage",
  },
] as const;
