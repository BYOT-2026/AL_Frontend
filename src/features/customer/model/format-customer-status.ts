import { formatMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

export function formatCustomerStatus(status: string): string {
  return formatMasterActiveDisabledStatus(status);
}