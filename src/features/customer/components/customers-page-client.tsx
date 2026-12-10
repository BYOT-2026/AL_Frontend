"use client";

import { MasterListPlaceholderScreen } from "@/features/masters";

/** Customers list — API wiring paused until product confirms fields and naming series. */
export function CustomersPageClient() {
  return (
    <MasterListPlaceholderScreen
      title="Customers"
      createButtonLabel="+ New Customer"
    />
  );
}