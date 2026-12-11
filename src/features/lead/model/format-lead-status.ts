import { formatLeadAndMockStatus } from "@/lib/masters/master-record-status";

/** Display label only — backend owns status values and transitions. */
export function formatLeadStatus(status: string): string {
  return formatLeadAndMockStatus(status);
}