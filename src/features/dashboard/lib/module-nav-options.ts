import type { PermissionKey } from "@/lib/permissions";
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
  type MasterModuleNavId,
} from "@/lib/routes/master-routes";

export type ModuleNavOption = {
  id: string;
  label: string;
  href: string;
  permission?: PermissionKey;
  anyPermission?: readonly PermissionKey[];
};

/** Flyout entries — `*.manage` where the API requires it; otherwise any signed-in user. */
export const MODULE_NAV_OPTIONS: Record<MasterModuleNavId, ModuleNavOption[]> =
  {
    overview: [
      {
        id: "overview-dashboard",
        label: "Dashboard",
        href: OVERVIEW_DASHBOARD_ROUTE,
        permission: "dashboard.view",
      },
      {
        id: "overview-budget-allocation",
        label: "Budget Allocation",
        href: BUDGET_ALLOCATION_ROUTE,
        anyPermission: ["budget.manage", "budget.log"],
      },
      {
        id: "overview-workflow",
        label: "Workflow",
        href: CRM_WORKFLOW_ROUTE,
      },
    ],
    crm: [
      {
        id: "crm-mocks",
        label: "Mocks",
        href: CRM_MOCKS_ROUTE,
      },
      {
        id: "crm-leads",
        label: "Leads",
        href: CRM_LEADS_ROUTE,
      },
      {
        id: "crm-enquiries",
        label: "Enquiry",
        href: CRM_ENQUIRIES_ROUTE,
      },
    ],
    buying: [
      {
        id: "buying-grns",
        label: "GRN",
        href: BUYING_GRNS_ROUTE,
        permission: "grn.manage",
      },
      {
        id: "buying-purchase-list",
        label: "Purchase List",
        href: BUYING_PURCHASE_LIST_ROUTE,
        permission: "purchase_list.manage",
      },
      {
        id: "buying-purchase-orders",
        label: "Purchase Order",
        href: BUYING_PURCHASE_ORDERS_ROUTE,
        permission: "purchase_order.manage",
      },
      {
        id: "buying-suppliers",
        label: "Suppliers",
        href: BUYING_SUPPLIERS_ROUTE,
        permission: "suppliers.manage",
      },
    ],
    selling: [
      {
        id: "selling-customers",
        label: "Customers",
        href: SELLING_CUSTOMERS_ROUTE,
      },
      {
        id: "selling-quotations",
        label: "Sales Quotation",
        href: SELLING_QUOTATIONS_ROUTE,
      },
      {
        id: "selling-sales-orders",
        label: "Sales Order",
        href: SELLING_SALES_ORDERS_ROUTE,
      },
      {
        id: "selling-final-orders",
        label: "Final Order",
        href: SELLING_FINAL_ORDERS_ROUTE,
      },
    ],
    stock: [
      {
        id: "stock-inventory",
        label: "Inventory",
        href: STOCK_INVENTORY_ROUTE,
      },
      {
        id: "stock-items",
        label: "Items",
        href: STOCK_ITEMS_ROUTE,
      },
      {
        id: "stock-facilities",
        label: "Facilities",
        href: STOCK_FACILITIES_ROUTE,
        permission: "facilities.manage",
      },
    ],
  };

export function moduleNavOptionsFor(
  moduleId: MasterModuleNavId
): ModuleNavOption[] {
  return MODULE_NAV_OPTIONS[moduleId];
}

export function isMasterModuleNavId(value: string): value is MasterModuleNavId {
  return (
    value === "overview" ||
    value === "crm" ||
    value === "buying" ||
    value === "selling" ||
    value === "stock"
  );
}
