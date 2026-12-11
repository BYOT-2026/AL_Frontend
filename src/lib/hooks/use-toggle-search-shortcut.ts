"use client";

import * as React from "react";

/** ⌘K (Mac) / Ctrl+K (Windows/Linux) toggles global page search. */
export function useToggleSearchShortcut(onToggle: () => void) {
  const onToggleRef = React.useRef(onToggle);
  onToggleRef.current = onToggle;

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.key) return;
      const key = event.key.toLowerCase();
      if (key !== "k") return;
      if (!event.metaKey && !event.ctrlKey) return;

      event.preventDefault();
      onToggleRef.current();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}