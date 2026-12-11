import { formatLeadAndMockStatus } from "@/lib/masters/master-record-status";

export function formatMockStatus(status: string | null): string {
  return formatLeadAndMockStatus(status);
}