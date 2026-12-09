import { DashboardAppLayout } from "@/features/dashboard/components/dashboard-app-layout";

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
