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
});