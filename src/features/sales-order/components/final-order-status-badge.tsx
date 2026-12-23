import { StatusBadge } from "@/components/ui/status-badge";
import {
  formatFinalOrderStatusLabel,
  isFinalOrderBilledStatus,
} from "@/features/sales-order/model/format-final-order-status";

export function FinalOrderStatusBadge({
  status,
  compact = false,
}: {
  status: string;
  compact?: boolean;
}) {
  return (
    <StatusBadge
      status={formatFinalOrderStatusLabel(status)}
      tone={isFinalOrderBilledStatus(status) ? "info" : "success"}
      compact={compact}
    />
  );
}
