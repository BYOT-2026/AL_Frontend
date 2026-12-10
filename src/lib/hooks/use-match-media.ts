"use client";

import * as React from "react";

/** `window.matchMedia` subscription — false on SSR and until mounted. */
export function useMatchMedia(query: string): boolean {
  const [matches, setMatches] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

/** Tailwind `md` breakpoint — phone / narrow PWA vs tablet+. */
export function useIsMobileLayout(): boolean {
  return useMatchMedia("(max-width: 767px)");
}