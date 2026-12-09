"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { cn } from "@/lib/utils";

/**
 * Client guard for `(app)` routes — cookie session via `/auth/me` bootstrap.
 * Always mounts `{children}` so instant-navigation validation can reach route segments.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isBootstrapping } = useAuth();

  React.useEffect(() => {
    if (isBootstrapping) return;
    if (!user) {
      router.replace("/login");
    }
  }, [isBootstrapping, router, user]);

  /** Keep shell visible when session snapshot exists; only block cold bootstrap. */
  const blocked = isBootstrapping && !user;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {blocked ? (
        <div className="bg-background absolute inset-0 z-10 flex flex-col">
          <PageContentSkeleton variant="table" />
        </div>
      ) : null}
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col",
          blocked && "pointer-events-none invisible"
        )}
        aria-hidden={blocked}
      >
        {children}
      </div>
    </div>
  );
}