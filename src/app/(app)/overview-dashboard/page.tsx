import { DashboardPageClient } from "@/features/dashboard/components/dashboard-page-client";

/**
 * Post-login dashboard home. {@link DashboardChrome} returns null (header sync only);
 * opt out of instant-nav validation so Next.js does not treat the segment as unrendered.
 */
export const instant = false;

export default function DashboardPage() {
  return <DashboardPageClient />;
}