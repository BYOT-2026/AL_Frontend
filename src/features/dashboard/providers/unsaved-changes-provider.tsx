"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

type PendingNavigation = () => void;

type UnsavedChangesContextValue = {
  register: (id: string, blocked: boolean) => void;
  unregister: (id: string) => void;
  /** Run `action` immediately, or show leave confirmation when blocked. */
  confirmNavigation: (action: PendingNavigation) => void;
  /** App route changes (sidebar, search, breadcrumbs). */
  tryNavigateTo: (href: string) => void;
};

const UnsavedChangesContext =
  React.createContext<UnsavedChangesContextValue | null>(null);

function useUnsavedChangesContext() {
  const ctx = React.useContext(UnsavedChangesContext);
  if (!ctx) {
    throw new Error(
      "useUnsavedChangesGuard must be used within UnsavedChangesProvider"
    );
  }
  return ctx;
}

export type DocumentUnsavedInput = {
  editable: boolean;
  hasPersistedId: boolean;
  isDirty: boolean;
};

export function isDocumentNavigationBlocked({
  editable,
  hasPersistedId,
  isDirty,
}: DocumentUnsavedInput): boolean {
  if (!editable) return false;
  return !hasPersistedId || isDirty;
}

function pathnameFromHref(href: string): string {
  if (href.startsWith("http://") || href.startsWith("https://")) {
    return new URL(href).pathname;
  }
  const bare = href.split("?")[0]?.split("#")[0] ?? href;
  return bare.startsWith("/") ? bare : `/${bare}`;
}

function toAppHref(href: string): string {
  if (href.startsWith("http://") || href.startsWith("https://")) {
    const url = new URL(href);
    return `${url.pathname}${url.search}${url.hash}`;
  }
  return href;
}

export function UnsavedChangesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = React.useRef(pathname);
  pathnameRef.current = pathname;

  const blockersRef = React.useRef(new Map<string, boolean>());
  const isBlockedRef = React.useRef(false);
  const [isBlocked, setIsBlocked] = React.useState(false);

  const allowNavigationRef = React.useRef(false);
  const historyGuardPushedRef = React.useRef(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const pendingNavigationRef = React.useRef<PendingNavigation | null>(null);

  const syncBlocked = React.useCallback(() => {
    const next = [...blockersRef.current.values()].some(Boolean);
    isBlockedRef.current = next;
    setIsBlocked(next);
  }, []);

  const register = React.useCallback(
    (id: string, blocked: boolean) => {
      blockersRef.current.set(id, blocked);
      syncBlocked();
    },
    [syncBlocked]
  );

  const unregister = React.useCallback(
    (id: string) => {
      blockersRef.current.delete(id);
      syncBlocked();
    },
    [syncBlocked]
  );

  const requestLeaveConfirmation = React.useCallback(
    (action: PendingNavigation) => {
      pendingNavigationRef.current = action;
      setDialogOpen(true);
    },
    []
  );

  const runPendingNavigation = React.useCallback(() => {
    const action = pendingNavigationRef.current;
    pendingNavigationRef.current = null;
    allowNavigationRef.current = true;
    action?.();
    queueMicrotask(() => {
      allowNavigationRef.current = false;
    });
  }, []);

  const confirmNavigation = React.useCallback(
    (action: PendingNavigation) => {
      if (!isBlockedRef.current) {
        action();
        return;
      }
      requestLeaveConfirmation(action);
    },
    [requestLeaveConfirmation]
  );

  const tryNavigateTo = React.useCallback(
    (href: string) => {
      const target = toAppHref(href);
      if (pathnameFromHref(target) === pathnameRef.current) {
        router.push(target);
        return;
      }
      if (!isBlockedRef.current || allowNavigationRef.current) {
        router.push(target);
        return;
      }
      requestLeaveConfirmation(() => router.push(target));
    },
    [requestLeaveConfirmation, router]
  );

  const value = React.useMemo(
    () => ({ register, unregister, confirmNavigation, tryNavigateTo }),
    [confirmNavigation, register, tryNavigateTo, unregister]
  );

  React.useEffect(() => {
    if (!isBlocked) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isBlocked]);

  React.useEffect(() => {
    if (!isBlocked) {
      historyGuardPushedRef.current = false;
      return;
    }

    if (!historyGuardPushedRef.current) {
      window.history.pushState(
        { __unsavedChangesGuard: 1 },
        "",
        window.location.href
      );
      historyGuardPushedRef.current = true;
    }

    const onPopState = () => {
      if (allowNavigationRef.current) return;
      window.history.pushState(
        { __unsavedChangesGuard: 1 },
        "",
        window.location.href
      );
      requestLeaveConfirmation(() => {
        window.history.go(-2);
      });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [isBlocked, requestLeaveConfirmation]);

  React.useEffect(() => {
    const onClickCapture = (event: MouseEvent) => {
      if (!isBlockedRef.current || allowNavigationRef.current) return;
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("download")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === pathnameRef.current) return;

      event.preventDefault();
      event.stopPropagation();
      tryNavigateTo(`${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", onClickCapture, true);
    return () => document.removeEventListener("click", onClickCapture, true);
  }, [tryNavigateTo]);

  return (
    <UnsavedChangesContext.Provider value={value}>
      {children}
      <ConfirmationDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            pendingNavigationRef.current = null;
          }
          setDialogOpen(open);
        }}
        title="Leave without saving?"
        description="Your changes have not been saved. If you leave now, you will lose them."
        confirmLabel="Leave"
        cancelLabel="Stay"
        tone="destructive"
        onConfirm={() => {
          runPendingNavigation();
          setDialogOpen(false);
        }}
        onCancel={() => {
          pendingNavigationRef.current = null;
        }}
      />
    </UnsavedChangesContext.Provider>
  );
}

export function useGuardedNavigate() {
  return useUnsavedChangesContext().tryNavigateTo;
}

export function useUnsavedChangesGuard(blocked: boolean) {
  const id = React.useId();
  const { register, unregister, confirmNavigation } =
    useUnsavedChangesContext();

  React.useLayoutEffect(() => {
    register(id, blocked);
    return () => unregister(id);
  }, [blocked, id, register, unregister]);

  return { confirmNavigation };
}