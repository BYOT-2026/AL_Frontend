import { describe, expect, it } from "vitest";

import {
  hasNextListPage,
  listPageNumberFromOffset,
  listPageStride,
  nextListPageOffset,
  previousListPageOffset,
} from "@/lib/list-pagination";

describe("list-pagination", () => {
  it("detects next page from rendered row count", () => {
    expect(hasNextListPage(0, 10, 13)).toBe(true);
    expect(hasNextListPage(0, 50, 13)).toBe(false);
    expect(hasNextListPage(10, 3, 13)).toBe(false);
  });

  it("advances offset by rendered row count", () => {
    expect(nextListPageOffset(0, 10, 50)).toBe(10);
    expect(nextListPageOffset(0, 0, 50)).toBe(50);
  });

  it("steps previous by page size", () => {
    expect(previousListPageOffset(10, 10)).toBe(0);
    expect(previousListPageOffset(0, 10)).toBe(0);
  });

  it("uses partial page stride when limit exceeds item count", () => {
    expect(listPageStride(50, 10, 13, 0)).toBe(10);
    expect(listPageStride(50, 3, 13, 10)).toBe(50);
    expect(listPageStride(10, 10, 13, 0)).toBe(10);
  });

  it("maps offset to page number", () => {
    expect(listPageNumberFromOffset(10, 10)).toBe(2);
    expect(listPageNumberFromOffset(10, 50)).toBe(1);
  });
});