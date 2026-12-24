import { describe, expect, it } from "vitest";

import {
  APP_PAGE_REGISTRY,
  formatAppPagePath,
  headerTitleForPathname,
} from "@/lib/navigation/app-page-registry";
import { searchAppPages } from "@/lib/navigation/app-page-search";

describe("formatAppPagePath", () => {
  it("joins module and page label", () => {
    const settings = APP_PAGE_REGISTRY.find(
      (page) => page.id === "configuration-settings"
    );
    expect(settings).toBeDefined();
    expect(formatAppPagePath(settings!)).toBe("Configuration / Settings");
  });

  it("joins Overview module pages as Dashboard and Budget Allocation", () => {
    const dashboard = APP_PAGE_REGISTRY.find((page) => page.id === "overview");
    const budget = APP_PAGE_REGISTRY.find(
      (page) => page.id === "budget-allocation"
    );
    expect(dashboard).toBeDefined();
    expect(budget).toBeDefined();
    expect(formatAppPagePath(dashboard!)).toBe("Overview / Dashboard");
    expect(formatAppPagePath(budget!)).toBe("Overview / Budget Allocation");
  });

  it("joins Workflow under Overview", () => {
    const workflow = APP_PAGE_REGISTRY.find(
      (page) => page.id === "overview-workflow"
    );
    expect(workflow).toBeDefined();
    expect(formatAppPagePath(workflow!)).toBe("Overview / Workflow");
  });
});

describe("headerTitleForPathname", () => {
  it("resolves configuration roles route", () => {
    expect(headerTitleForPathname("/configuration-roles")).toBe(
      "Configuration / Roles"
    );
  });
});

describe("searchAppPages", () => {
  const pages = APP_PAGE_REGISTRY;

  it("returns all pages when query is empty", () => {
    expect(searchAppPages(pages, "").map((row) => row.page.id)).toHaveLength(
      pages.length
    );
  });

  it("matches label prefixes and keywords", () => {
    const ids = searchAppPages(pages, "cust").map((row) => row.page.id);
    expect(ids[0]).toBe("selling-customers");
  });

  it("matches path segments for multi-word queries", () => {
    const ids = searchAppPages(pages, "stock items").map((row) => row.page.id);
    expect(ids).toContain("stock-items");
  });

  it("matches acronyms on module groups", () => {
    const ids = searchAppPages(pages, "crm lead").map((row) => row.page.id);
    expect(ids).toContain("crm-leads");
  });

  it("matches display paths", () => {
    const ids = searchAppPages(pages, "configuration roles").map(
      (row) => row.page.id
    );
    expect(ids[0]).toBe("configuration-roles");
  });

  it("matches Overview dashboard display path", () => {
    const ids = searchAppPages(pages, "overview dashboard").map(
      (row) => row.page.id
    );
    expect(ids[0]).toBe("overview");
  });
});
