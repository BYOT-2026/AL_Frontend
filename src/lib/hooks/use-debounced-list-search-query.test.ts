import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  LIST_SEARCH_DEBOUNCE_MS,
  useDebouncedListSearchQuery,
} from "@/lib/hooks/use-debounced-list-search-query";

describe("useDebouncedListSearchQuery", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps a trailing space after the debounced URL commits the trimmed query", () => {
    vi.useFakeTimers();
    const onCommit = vi.fn();

    const { result, rerender } = renderHook(
      ({ urlQ }: { urlQ: string }) =>
        useDebouncedListSearchQuery({ urlQ, onCommit }),
      { initialProps: { urlQ: "" } }
    );

    act(() => {
      result.current.setSearchInput("Rahul ");
    });

    act(() => {
      vi.advanceTimersByTime(LIST_SEARCH_DEBOUNCE_MS);
    });

    expect(onCommit).toHaveBeenCalledWith("Rahul");

    rerender({ urlQ: "Rahul" });

    expect(result.current.searchInput).toBe("Rahul ");

    vi.useRealTimers();
  });

  it("commits the first word on a trailing space when the URL is still empty", () => {
    vi.useFakeTimers();
    const onCommit = vi.fn();

    const { result } = renderHook(() =>
      useDebouncedListSearchQuery({ urlQ: "", onCommit })
    );

    act(() => {
      result.current.setSearchInput("Rahul ");
    });

    act(() => {
      vi.advanceTimersByTime(LIST_SEARCH_DEBOUNCE_MS);
    });

    expect(onCommit).toHaveBeenCalledWith("Rahul");

    vi.useRealTimers();
  });

  it("waits for the next word when the URL already matches the trailing-space prefix", () => {
    vi.useFakeTimers();
    const onCommit = vi.fn();

    const { result } = renderHook(() =>
      useDebouncedListSearchQuery({ urlQ: "Rahul", onCommit })
    );

    act(() => {
      result.current.setSearchInput("Rahul ");
    });

    act(() => {
      vi.advanceTimersByTime(LIST_SEARCH_DEBOUNCE_MS);
    });

    expect(onCommit).not.toHaveBeenCalled();

    act(() => {
      result.current.setSearchInput("Rahul Varma");
    });

    act(() => {
      vi.advanceTimersByTime(LIST_SEARCH_DEBOUNCE_MS);
    });

    expect(onCommit).toHaveBeenCalledWith("Rahul Varma");

    vi.useRealTimers();
  });

  it("syncs from URL when the trimmed query actually changes", () => {
    const onCommit = vi.fn();

    const { result, rerender } = renderHook(
      ({ urlQ }: { urlQ: string }) =>
        useDebouncedListSearchQuery({ urlQ, onCommit }),
      { initialProps: { urlQ: "alpha" } }
    );

    act(() => {
      result.current.setSearchInput("alpha beta");
    });

    rerender({ urlQ: "gamma" });

    expect(result.current.searchInput).toBe("gamma");
  });
});