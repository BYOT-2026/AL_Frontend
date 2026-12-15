"use client";

import { StatusBadge } from "@/components/ui/status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  formatEnquiryStatus,
  isEnquiryCancelledStatus,
} from "@/features/enquiry/model/format-enquiry-status";
import { formatEnquiryCancelReasonForDisplay } from "@/lib/settings/enquiry-cancel-reason-setting";

export function EnquiryStatusBadge({
  status,
  reason = null,
  compact = true,
}: {
  status: string | null | undefined;
  reason?: string | null;
  compact?: boolean;
}) {
  const statusLabel = formatEnquiryStatus(status);
  const badge = <StatusBadge status={statusLabel} compact={compact} />;

  if (!isEnquiryCancelledStatus(status)) {
    return badge;
  }

  const reasonLabel = formatEnquiryCancelReasonForDisplay(reason ?? "");
  if (!reasonLabel) {
    return badge;
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className="inline-flex cursor-default outline-none"
            aria-label={`Cancelled. Reason: ${reasonLabel}`}
          />
        }
      >
        {badge}
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs text-pretty">
        {reasonLabel}
      </TooltipContent>
    </Tooltip>
  );
}