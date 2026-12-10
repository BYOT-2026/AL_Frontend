import { Suspense } from "react";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { ProfilePageClient } from "@/features/profile/components/profile-page-client";

/**
 * Auth/bootstrap + {@link DashboardChrome} (null render for header sync).
 * Opt out of instant-nav validation — see instant-unrendered-segment.
 */
export const instant = false;

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageContentSkeleton variant="form" />}>
      <ProfilePageClient />
    </Suspense>
  );
}