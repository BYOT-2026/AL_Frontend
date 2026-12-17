"use client";

import { StatusBadge } from "@/components/ui/status-badge";
import { formatQuotationStatus } from "@/features/quotation/model/format-quotation-status";

export function QuotationStatusBadge({
  status,
  compact = true,
}: {
  status: string | null | undefined;
  compact?: boolean;
}) {
  return (
    <StatusBadge
      status={formatQuotationStatus(status)}
      compact={compact}
    />
  );
}