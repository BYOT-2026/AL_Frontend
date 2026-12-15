"use client";

import * as React from "react";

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
    setSearchInput(urlQ);
  }, [urlQ]);

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === urlQ.trim()) return;
      onCommit(trimmed);
    }, debounceMs);
    return () => window.clearTimeout(handle);
  }, [debounceMs, onCommit, searchInput, urlQ]);

  return { searchInput, setSearchInput };
}