import { CONFIGURATION_SETTINGS_ROUTE } from "@/lib/routes/configuration-routes";
import {
  BUYING_GRNS_ROUTE,
  BUYING_PURCHASE_ORDERS_ROUTE,
  CRM_ENQUIRIES_ROUTE,
  CRM_LEADS_ROUTE,
  SELLING_CUSTOMERS_ROUTE,
  SELLING_QUOTATIONS_ROUTE,
  SELLING_SALES_ORDERS_ROUTE,
  SELLING_FINAL_ORDERS_ROUTE,
  STOCK_INVENTORY_ROUTE,
  OVERVIEW_DASHBOARD_ROUTE,
} from "@/lib/routes/master-routes";
import type { AppHeaderBreadcrumbSegment } from "@/components/shared/app-header-breadcrumb";
import {
  APP_PAGE_REGISTRY,
  type AppPageRegistryEntry,
} from "@/lib/navigation/app-page-registry";

const GROUP_LANDING_HREF: Record<string, string> = {
  Overview: OVERVIEW_DASHBOARD_ROUTE,
  Account: "/profile",
  CRM: CRM_LEADS_ROUTE,
  Buying: BUYING_GRNS_ROUTE,
  Selling: SELLING_CUSTOMERS_ROUTE,
  Stock: STOCK_INVENTORY_ROUTE,
  Configuration: CONFIGURATION_SETTINGS_ROUTE,
};

type NestedSuffixRule = {
  suffix: string;
  extra: readonly { label: string }[];
  parentHref?: string;
};

const NESTED_SUFFIX_BY_PAGE_ID: Record<string, NestedSuffixRule[]> = {
  "stock-inventory": [
    {
      suffix: "/adjustments/new",
      extra: [{ label: "New Adjustment" }],
      parentHref: `${STOCK_INVENTORY_ROUTE}?tab=adjustments`,
    },
    {
      suffix: "/transfers/new",
      extra: [{ label: "New Transfer" }],
      parentHref: `${STOCK_INVENTORY_ROUTE}?tab=transfers`,
    },
  ],
  "buying-grns": [
    {
      suffix: "/new",
      extra: [{ label: "New" }],
      parentHref: BUYING_GRNS_ROUTE,
    },
  ],
  "buying-purchase-orders": [
    {
      suffix: "/new",
      extra: [{ label: "New" }],
      parentHref: BUYING_PURCHASE_ORDERS_ROUTE,
    },
  ],
  "crm-enquiries": [
    {
      suffix: "/new",
      extra: [{ label: "New" }],
      parentHref: CRM_ENQUIRIES_ROUTE,
    },
  ],
  "selling-quotations": [
    {
      suffix: "/new",
      extra: [{ label: "New" }],
      parentHref: SELLING_QUOTATIONS_ROUTE,
    },
  ],
  "selling-sales-orders": [
    {
      suffix: "/new",
      extra: [{ label: "New" }],
      parentHref: SELLING_SALES_ORDERS_ROUTE,
    },
  ],
};

const BUYING_GRN_ID_REMAINDER =
  /^\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CRM_ENQUIRY_ID_REMAINDER = BUYING_GRN_ID_REMAINDER;

const SELLING_QUOTATION_ID_REMAINDER = BUYING_GRN_ID_REMAINDER;

const SELLING_SALES_ORDER_ID_REMAINDER = BUYING_GRN_ID_REMAINDER;

const SELLING_FINAL_ORDER_ID_REMAINDER = BUYING_GRN_ID_REMAINDER;

const BUYING_PURCHASE_ORDER_ID_REMAINDER = BUYING_GRN_ID_REMAINDER;

function buyingGrnDetailBreadcrumb(
  remainder: string
): AppHeaderBreadcrumbSegment[] | null {
  if (!BUYING_GRN_ID_REMAINDER.test(remainder)) {
    return null;
  }
  return [
    { label: "Buying", href: BUYING_GRNS_ROUTE },
    { label: "GRN", href: BUYING_GRNS_ROUTE },
    { label: "Details" },
  ];
}

function crmEnquiryDetailBreadcrumb(
  remainder: string
): AppHeaderBreadcrumbSegment[] | null {
  if (!CRM_ENQUIRY_ID_REMAINDER.test(remainder)) {
    return null;
  }
  return [
    { label: "CRM", href: CRM_LEADS_ROUTE },
    { label: "Enquiry", href: CRM_ENQUIRIES_ROUTE },
    { label: "Details" },
  ];
}

function sellingQuotationDetailBreadcrumb(
  remainder: string
): AppHeaderBreadcrumbSegment[] | null {
  if (!SELLING_QUOTATION_ID_REMAINDER.test(remainder)) {
    return null;
  }
  return [
    { label: "Selling", href: GROUP_LANDING_HREF.Selling },
    { label: "Sales Quotation", href: SELLING_QUOTATIONS_ROUTE },
    { label: "Details" },
  ];
}

function sellingSalesOrderDetailBreadcrumb(
  remainder: string
): AppHeaderBreadcrumbSegment[] | null {
  if (!SELLING_SALES_ORDER_ID_REMAINDER.test(remainder)) {
    return null;
  }
  return [
    { label: "Selling", href: GROUP_LANDING_HREF.Selling },
    { label: "Sales Order", href: SELLING_SALES_ORDERS_ROUTE },
    { label: "Details" },
  ];
}

function sellingFinalOrderDetailBreadcrumb(
  remainder: string
): AppHeaderBreadcrumbSegment[] | null {
  if (!SELLING_FINAL_ORDER_ID_REMAINDER.test(remainder)) {
    return null;
  }
  return [
    { label: "Selling", href: GROUP_LANDING_HREF.Selling },
    { label: "Final Order", href: SELLING_FINAL_ORDERS_ROUTE },
    { label: "Details" },
  ];
}

function buyingPurchaseOrderDetailBreadcrumb(
  remainder: string
): AppHeaderBreadcrumbSegment[] | null {
  if (!BUYING_PURCHASE_ORDER_ID_REMAINDER.test(remainder)) {
    return null;
  }
  return [
    { label: "Buying", href: GROUP_LANDING_HREF.Buying },
    { label: "Purchase Order", href: BUYING_PURCHASE_ORDERS_ROUTE },
    { label: "Details" },
  ];
}

function normalizePathname(pathname: string): string {
  const path = pathname.split("?")[0]?.split("#")[0] ?? pathname;
  return path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
}

function findRegistryPageForPath(
  path: string
): { page: AppPageRegistryEntry; remainder: string } | null {
  const matches = APP_PAGE_REGISTRY.filter(
    (entry) => path === entry.href || path.startsWith(`${entry.href}/`)
  ).sort((a, b) => b.href.length - a.href.length);

  const page = matches[0];
  if (!page) {
    return null;
  }
  const remainder = path === page.href ? "" : path.slice(page.href.length);
  return { page, remainder };
}

function findNestedSuffix(
  pageId: string,
  remainder: string
): NestedSuffixRule | null {
  if (!remainder) {
    return null;
  }
  const rules = NESTED_SUFFIX_BY_PAGE_ID[pageId];
  if (!rules) {
    return null;
  }
  return rules.find((rule) => rule.suffix === remainder) ?? null;
}

function segmentsForRegistryPage(
  page: AppPageRegistryEntry,
  linkPageLabel: boolean,
  pageHref?: string
): AppHeaderBreadcrumbSegment[] {
  const groupHref = GROUP_LANDING_HREF[page.group];
  const segments: AppHeaderBreadcrumbSegment[] = [
    groupHref ? { label: page.group, href: groupHref } : { label: page.group },
  ];

  if (linkPageLabel) {
    segments.push({
      label: page.label,
      href: pageHref ?? page.href,
    });
  } else {
    segments.push({ label: page.label });
  }

  return segments;
}

/** Breadcrumb segments for the app header; null when the route is not in the registry. */
export function headerBreadcrumbSegmentsForPathname(
  pathname: string
): AppHeaderBreadcrumbSegment[] | null {
  const path = normalizePathname(pathname);
  const match = findRegistryPageForPath(path);
  if (!match) {
    return null;
  }

  const { page, remainder } = match;

  if (page.id === "buying-grns" && remainder) {
    const grnDetail = buyingGrnDetailBreadcrumb(remainder);
    if (grnDetail) {
      return grnDetail;
    }
  }

  if (page.id === "crm-enquiries" && remainder) {
    const enquiryDetail = crmEnquiryDetailBreadcrumb(remainder);
    if (enquiryDetail) {
      return enquiryDetail;
    }
  }

  if (page.id === "selling-quotations" && remainder) {
    const quotationDetail = sellingQuotationDetailBreadcrumb(remainder);
    if (quotationDetail) {
      return quotationDetail;
    }
  }

  if (page.id === "selling-sales-orders" && remainder) {
    const salesOrderDetail = sellingSalesOrderDetailBreadcrumb(remainder);
    if (salesOrderDetail) {
      return salesOrderDetail;
    }
  }

  if (page.id === "selling-final-orders" && remainder) {
    const finalOrderDetail = sellingFinalOrderDetailBreadcrumb(remainder);
    if (finalOrderDetail) {
      return finalOrderDetail;
    }
  }

  if (page.id === "buying-purchase-orders" && remainder) {
    const purchaseOrderDetail = buyingPurchaseOrderDetailBreadcrumb(remainder);
    if (purchaseOrderDetail) {
      return purchaseOrderDetail;
    }
  }

  const nested = findNestedSuffix(page.id, remainder);

  if (nested) {
    const base = segmentsForRegistryPage(
      page,
      true,
      nested.parentHref ?? page.href
    );
    return [...base, ...nested.extra.map((row) => ({ label: row.label }))];
  }

  return segmentsForRegistryPage(page, remainder.length > 0);
}
