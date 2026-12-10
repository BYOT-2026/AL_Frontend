import type { PermissionKey } from "@/lib/permissions";
import {
  BUYING_SUPPLIERS_ROUTE,
  CRM_LEADS_ROUTE,
  CRM_MOCKS_ROUTE,
  SELLING_CUSTOMERS_ROUTE,
  STOCK_FACILITIES_ROUTE,
  STOCK_ITEMS_ROUTE,
  type MasterModuleNavId,
} from "@/lib/routes/master-routes";

export type ModuleNavOption = {
  id: string;
  label: string;
  href: string;
  permission?: PermissionKey;
};

const MASTER_LIST_PERMISSION: PermissionKey = "master.view";

/** Flyout entries for each main rail module (masters only for now). */
export const MODULE_NAV_OPTIONS: Record<MasterModuleNavId, ModuleNavOption[]> = {
  crm: [
    {
      id: "crm-mocks",
      label: "Mocks",
      href: CRM_MOCKS_ROUTE,
      permission: MASTER_LIST_PERMISSION,
    },
    {
      id: "crm-leads",
      label: "Leads",
      href: CRM_LEADS_ROUTE,
      permission: MASTER_LIST_PERMISSION,
    },
  ],
  buying: [
    {
      id: "buying-suppliers",
      label: "Suppliers",
      href: BUYING_SUPPLIERS_ROUTE,
      permission: MASTER_LIST_PERMISSION,
    },
  ],
  selling: [
    {
      id: "selling-customers",
      label: "Customers",
      href: SELLING_CUSTOMERS_ROUTE,
      permission: MASTER_LIST_PERMISSION,
    },
  ],
  stock: [
    {
      id: "stock-items",
      label: "Items",
      href: STOCK_ITEMS_ROUTE,
      permission: MASTER_LIST_PERMISSION,
    },
    {
      id: "stock-facilities",
      label: "Facilities",
      href: STOCK_FACILITIES_ROUTE,
      permission: MASTER_LIST_PERMISSION,
    },
  ],
};

export function moduleNavOptionsFor(
  moduleId: MasterModuleNavId
): ModuleNavOption[] {
  return MODULE_NAV_OPTIONS[moduleId];
}

export function isMasterModuleNavId(
  value: string
): value is MasterModuleNavId {
  return value === "crm" || value === "buying" || value === "selling" || value === "stock";
}