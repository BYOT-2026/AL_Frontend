import { Suspense } from "react";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { RequireAuth } from "@/features/auth/components/require-auth";
import { DashboardAppLayout } from "@/features/dashboard/components/dashboard-app-layout";

/**
 * Authenticated app chrome — shell persists across dashboard / profile / users.
 */
export default function AppSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<PageContentSkeleton variant="table" />}>
      <RequireAuth>
        <DashboardAppLayout>{children}</DashboardAppLayout>
      </RequireAuth>
    </Suspense>
  );
}
