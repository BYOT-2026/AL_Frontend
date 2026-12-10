"use client";

import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";

/** Overview home — shell title only; main chrome lives in `(app)/layout`. */
export function DashboardPageClient() {
  return <DashboardChrome title="Overview" />;
}