import { formatMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

export function formatItemStatus(status: string | null): string {
  return formatMasterActiveDisabledStatus(status);
}