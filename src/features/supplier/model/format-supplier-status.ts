import { formatMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

export function formatSupplierStatus(status: string | null): string {
  return formatMasterActiveDisabledStatus(status);
}