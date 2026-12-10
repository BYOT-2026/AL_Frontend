import type { Metadata } from "next";
import { Suspense } from "react";

import { RequireAuth } from "@/features/auth/components/require-auth";
import { DashboardAppLayout } from "@/features/dashboard/components/dashboard-app-layout";
import { PWA_NAME } from "@/lib/pwa/constants";

export const metadata: Metadata = {
  title: PWA_NAME,
};

/**
 * Authenticated app chrome — shell persists across dashboard / profile / users.
 */
export default function AppSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <RequireAuth>
        <DashboardAppLayout>{children}</DashboardAppLayout>
      </RequireAuth>
    </Suspense>
  );
}
