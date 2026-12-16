import { describe, expect, it } from "vitest";

import {
  haystackMatchesListSearch,
  listSearchQueriesEquivalent,
  listSearchTokens,
} from "@/lib/search/list-haystack-search";

describe("listSearchQueriesEquivalent", () => {
  it("treats extra spaces and case as equivalent", () => {
    expect(listSearchQueriesEquivalent("  Rahul  Varma ", "rahul varma")).toBe(
      true
    );
    expect(listSearchQueriesEquivalent("Rahul ", "Rahul")).toBe(true);
  });

  it("detects different queries", () => {
    expect(listSearchQueriesEquivalent("Rahul", "Varma")).toBe(false);
  });
});

describe("listSearchTokens", () => {
  it("splits on whitespace and lowercases", () => {
    expect(listSearchTokens("  Stock   Items ")).toEqual(["stock", "items"]);
  });

  it("returns empty for blank query", () => {
    expect(listSearchTokens("   ")).toEqual([]);
  });
});

describe("haystackMatchesListSearch", () => {
  it("matches when every token appears in haystack", () => {
    expect(
      haystackMatchesListSearch("buying grn submitted inv-001", "grn inv")
    ).toBe(true);
  });

  it("rejects when a token is missing", () => {
    expect(
      haystackMatchesListSearch("buying grn submitted", "grn supplier")
    ).toBe(false);
  });

  it("allows empty query", () => {
    expect(haystackMatchesListSearch("anything", "")).toBe(true);
  });
});