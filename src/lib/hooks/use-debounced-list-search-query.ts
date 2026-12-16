"use client";

import * as React from "react";

import { listSearchQueriesEquivalent } from "@/lib/search/list-haystack-search";

export const LIST_SEARCH_DEBOUNCE_MS = 350;

/**
 * Local input state synced from URL `q`, debounced before committing back (API / shareable URL).
 */
export function useDebouncedListSearchQuery({
  urlQ,
  onCommit,
  debounceMs = LIST_SEARCH_DEBOUNCE_MS,
}: {
  urlQ: string;
  onCommit: (trimmedQ: string) => void;
  debounceMs?: number;
}): {
  searchInput: string;
  setSearchInput: React.Dispatch<React.SetStateAction<string>>;
} {
  const [searchInput, setSearchInput] = React.useState(urlQ);

  React.useEffect(() => {
    setSearchInput((current) => {
      if (listSearchQueriesEquivalent(current, urlQ)) {
        return current;
      }
      return urlQ;
    });
  }, [urlQ]);

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (listSearchQueriesEquivalent(searchInput, urlQ)) return;
      if (trimmed.length > 0 && searchInput.endsWith(" ")) {
        // "Rahul " — apply filter for Rahul but keep the space for the next word.
        if (!listSearchQueriesEquivalent(trimmed, urlQ)) {
          onCommit(trimmed);
        }
        return;
      }
      onCommit(trimmed);
    }, debounceMs);
    return () => window.clearTimeout(handle);
  }, [debounceMs, onCommit, searchInput, urlQ]);

  return { searchInput, setSearchInput };
}