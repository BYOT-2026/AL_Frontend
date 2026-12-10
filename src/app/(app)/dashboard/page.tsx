"use client";

import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";

/**
 * Post-login dashboard home — chrome lives in (app)/layout.
 */
export default function DashboardPage() {
  return <DashboardChrome title="Overview" />;
}
