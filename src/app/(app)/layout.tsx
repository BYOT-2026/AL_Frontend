import type { Metadata } from "next";

import { DashboardAppLayout } from "@/features/dashboard/components/dashboard-app-layout";
import { PWA_NAME } from "@/lib/pwa/constants";

export const metadata: Metadata = {
  title: PWA_NAME,
};

/**
 * Cookie session and auth bootstrap run in the client (`AuthProvider`, `/auth/me`).
 * Skip instant-navigation validation for this segment — see instant-unrendered-segment.
 */
export const instant = false;

/**
 * Authenticated app chrome — shell persists across dashboard / profile / users.
 */
export default function AppSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardAppLayout>{children}</DashboardAppLayout>;
}