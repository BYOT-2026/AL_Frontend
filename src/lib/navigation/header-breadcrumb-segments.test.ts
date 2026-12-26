import { describe, expect, it } from "vitest";

import { headerBreadcrumbSegmentsForPathname } from "@/lib/navigation/header-breadcrumb-segments";
import {
  BUDGET_ALLOCATION_ROUTE,
  OVERVIEW_DASHBOARD_ROUTE,
  CRM_WORKFLOW_ROUTE,
  BUYING_GRNS_NEW_ROUTE,
  BUYING_GRNS_ROUTE,
  BUYING_PURCHASE_ORDERS_NEW_ROUTE,
  BUYING_PURCHASE_ORDERS_ROUTE,
  buyingPurchaseOrderDetailRoute,
  CRM_ENQUIRIES_NEW_ROUTE,
  CRM_ENQUIRIES_ROUTE,
  SELLING_QUOTATIONS_NEW_ROUTE,
  SELLING_QUOTATIONS_ROUTE,
  SELLING_SALES_ORDERS_NEW_ROUTE,
  SELLING_SALES_ORDERS_ROUTE,
  STOCK_INVENTORY_ADJUSTMENTS_NEW_ROUTE,
  STOCK_INVENTORY_ROUTE,
  STOCK_INVENTORY_TRANSFERS_NEW_ROUTE,
  crmEnquiryDetailRoute,
  sellingQuotationDetailRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";

describe("headerBreadcrumbSegmentsForPathname", () => {
  it("shows Overview / Dashboard on the dashboard home", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(OVERVIEW_DASHBOARD_ROUTE)
    ).toEqual([
      { label: "Overview", href: OVERVIEW_DASHBOARD_ROUTE },
      { label: "Dashboard" },
    ]);
  });

  it("shows Overview / Budget Allocation on the budget page", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(BUDGET_ALLOCATION_ROUTE)
    ).toEqual([
      { label: "Overview", href: OVERVIEW_DASHBOARD_ROUTE },
      { label: "Budget Allocation" },
    ]);
  });

  it("shows Overview / Workflow on the workflow page", () => {
    expect(headerBreadcrumbSegmentsForPathname(CRM_WORKFLOW_ROUTE)).toEqual([
      { label: "Overview", href: OVERVIEW_DASHBOARD_ROUTE },
      { label: "Workflow" },
    ]);
  });

  it("keeps Profile under Account", () => {
    expect(headerBreadcrumbSegmentsForPathname("/profile")).toEqual([
      { label: "Account", href: "/profile" },
      { label: "Profile" },
    ]);
  });

  it("links module only on a registry list page", () => {
    expect(headerBreadcrumbSegmentsForPathname(STOCK_INVENTORY_ROUTE)).toEqual([
      { label: "Stock", href: STOCK_INVENTORY_ROUTE },
      { label: "Inventory" },
    ]);
  });

  it("appends nested adjustment create without replacing the inventory trail", () => {
    const segments = headerBreadcrumbSegmentsForPathname(
      STOCK_INVENTORY_ADJUSTMENTS_NEW_ROUTE
    );
    expect(segments?.map((row) => row.label)).toEqual([
      "Stock",
      "Inventory",
      "New Adjustment",
    ]);
    expect(segments?.[0]?.href).toBe(STOCK_INVENTORY_ROUTE);
    expect(segments?.[1]?.href).toContain("tab=adjustments");
    expect(segments?.[2]?.href).toBeUndefined();
  });

  it("appends nested transfer create", () => {
    const segments = headerBreadcrumbSegmentsForPathname(
      STOCK_INVENTORY_TRANSFERS_NEW_ROUTE
    );
    expect(segments?.map((row) => row.label)).toEqual([
      "Stock",
      "Inventory",
      "New Transfer",
    ]);
    expect(segments?.[1]?.href).toContain("tab=transfers");
  });

  it("links purchase order list under Buying", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(BUYING_PURCHASE_ORDERS_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["Buying", "Purchase Order"]);
  });

  it("appends purchase order create under Buying", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(
        BUYING_PURCHASE_ORDERS_NEW_ROUTE
      )?.map((row) => row.label)
    ).toEqual(["Buying", "Purchase Order", "New"]);
    expect(
      headerBreadcrumbSegmentsForPathname(BUYING_PURCHASE_ORDERS_NEW_ROUTE)?.[1]
        ?.href
    ).toBe(BUYING_PURCHASE_ORDERS_ROUTE);
  });

  it("appends purchase order detail placeholder for UUID routes", () => {
    const purchaseOrderId = "d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44";
    expect(
      headerBreadcrumbSegmentsForPathname(
        buyingPurchaseOrderDetailRoute(purchaseOrderId)
      )?.map((row) => row.label)
    ).toEqual(["Buying", "Purchase Order", "Details"]);
    expect(
      headerBreadcrumbSegmentsForPathname(
        buyingPurchaseOrderDetailRoute(purchaseOrderId)
      )?.[1]?.href
    ).toBe(BUYING_PURCHASE_ORDERS_ROUTE);
  });

  it("appends GRN create under buying", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(BUYING_GRNS_NEW_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["Buying", "GRN", "New"]);
    expect(
      headerBreadcrumbSegmentsForPathname(BUYING_GRNS_NEW_ROUTE)?.[1]?.href
    ).toBe(BUYING_GRNS_ROUTE);
  });

  it("links enquiry list under CRM", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(CRM_ENQUIRIES_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["CRM", "Enquiry"]);
  });

  it("appends enquiry create under CRM", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(CRM_ENQUIRIES_NEW_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["CRM", "Enquiry", "New"]);
    expect(
      headerBreadcrumbSegmentsForPathname(CRM_ENQUIRIES_NEW_ROUTE)?.[1]?.href
    ).toBe(CRM_ENQUIRIES_ROUTE);
  });

  it("links sales order list under Selling", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(SELLING_SALES_ORDERS_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["Selling", "Sales Order"]);
  });

  it("appends sales order create under Selling", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(SELLING_SALES_ORDERS_NEW_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["Selling", "Sales Order", "New"]);
    expect(
      headerBreadcrumbSegmentsForPathname(SELLING_SALES_ORDERS_NEW_ROUTE)?.[1]
        ?.href
    ).toBe(SELLING_SALES_ORDERS_ROUTE);
  });

  it("appends sales order detail placeholder for UUID routes", () => {
    const salesOrderId = "c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33";
    expect(
      headerBreadcrumbSegmentsForPathname(
        sellingSalesOrderDetailRoute(salesOrderId)
      )?.map((row) => row.label)
    ).toEqual(["Selling", "Sales Order", "Details"]);
    expect(
      headerBreadcrumbSegmentsForPathname(
        sellingSalesOrderDetailRoute(salesOrderId)
      )?.[1]?.href
    ).toBe(SELLING_SALES_ORDERS_ROUTE);
  });

  it("links sales quotation list under Selling", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(SELLING_QUOTATIONS_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["Selling", "Sales Quotation"]);
  });

  it("appends quotation create under Selling", () => {
    expect(
      headerBreadcrumbSegmentsForPathname(SELLING_QUOTATIONS_NEW_ROUTE)?.map(
        (row) => row.label
      )
    ).toEqual(["Selling", "Sales Quotation", "New"]);
    expect(
      headerBreadcrumbSegmentsForPathname(SELLING_QUOTATIONS_NEW_ROUTE)?.[1]
        ?.href
    ).toBe(SELLING_QUOTATIONS_ROUTE);
  });

  it("appends quotation detail placeholder for UUID routes", () => {
    const quotationId = "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22";
    expect(
      headerBreadcrumbSegmentsForPathname(
        sellingQuotationDetailRoute(quotationId)
      )?.map((row) => row.label)
    ).toEqual(["Selling", "Sales Quotation", "Details"]);
    expect(
      headerBreadcrumbSegmentsForPathname(
        sellingQuotationDetailRoute(quotationId)
      )?.[1]?.href
    ).toBe(SELLING_QUOTATIONS_ROUTE);
  });

  it("appends enquiry detail placeholder for UUID routes", () => {
    const enquiryId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
    expect(
      headerBreadcrumbSegmentsForPathname(
        crmEnquiryDetailRoute(enquiryId)
      )?.map((row) => row.label)
    ).toEqual(["CRM", "Enquiry", "Details"]);
    expect(
      headerBreadcrumbSegmentsForPathname(crmEnquiryDetailRoute(enquiryId))?.[1]
        ?.href
    ).toBe(CRM_ENQUIRIES_ROUTE);
  });

  it("returns null for unknown routes", () => {
    expect(headerBreadcrumbSegmentsForPathname("/unknown")).toBeNull();
  });
});
