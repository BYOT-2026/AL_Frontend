import { describe, expect, it } from "vitest";

import { APP_PAGE_REGISTRY } from "@/lib/navigation/app-page-registry";
import {
  filterAppPagesForUser,
  groupAppPages,
} from "@/lib/navigation/filter-app-pages";

describe("filterAppPagesForUser", () => {
  it("hides permission-gated pages when the user lacks the key", () => {
    const visible = filterAppPagesForUser(APP_PAGE_REGISTRY, () => false);
    expect(visible.some((page) => page.id === "configuration-users")).toBe(
      false
    );
    expect(visible.some((page) => page.id === "overview")).toBe(false);
    expect(visible.some((page) => page.id === "overview-workflow")).toBe(true);
  });

  it("shows dashboard in search when dashboard.view is granted", () => {
    const visible = filterAppPagesForUser(
      APP_PAGE_REGISTRY,
      (key) => key === "dashboard.view"
    );
    expect(visible.some((page) => page.id === "overview")).toBe(true);
  });

  it("shows permission-gated pages when allowed", () => {
    const visible = filterAppPagesForUser(APP_PAGE_REGISTRY, (key) =>
      key === "users.manage" ? true : false
    );
    expect(visible.some((page) => page.id === "configuration-users")).toBe(
      true
    );
    expect(visible.some((page) => page.id === "configuration-roles")).toBe(
      false
    );
  });
});

describe("groupAppPages", () => {
  it("preserves registry group order", () => {
    const groups = groupAppPages(
      filterAppPagesForUser(APP_PAGE_REGISTRY, () => true)
    );
    expect(groups[0]?.group).toBe("Overview");
    expect(groups[0]?.pages.map((page) => page.id)).toEqual([
      "overview",
      "budget-allocation",
      "overview-workflow",
    ]);
    expect(groups.map((g) => g.group)).toContain("Stock");
  });
});
