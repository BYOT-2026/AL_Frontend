"use client";

import { usePathname } from "next/navigation";
import * as React from "react";

import { PWA_NAME } from "@/lib/pwa/constants";

/**
 * Locks the browser tab to the product name. Next can briefly set `<title>` to the
 * dev origin (e.g. localhost:3000) while soft-navigating; apply synchronously in
 * layout effects and on `<title>` mutations.
 */
export function StableDocumentTitle({ title = PWA_NAME }: { title?: string }) {
  const pathname = usePathname();

  const apply = React.useCallback(() => {
    if (document.title !== title) {
      document.title = title;
    }
  }, [title]);

  React.useLayoutEffect(() => {
    apply();
  }, [apply, pathname]);

  React.useLayoutEffect(() => {
    apply();
    const titleEl = document.querySelector("title");
    const observer = new MutationObserver(apply);
    if (titleEl) {
      observer.observe(titleEl, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    } else {
      observer.observe(document.head, { childList: true, subtree: true });
    }
    return () => observer.disconnect();
  }, [apply]);

  return null;
}