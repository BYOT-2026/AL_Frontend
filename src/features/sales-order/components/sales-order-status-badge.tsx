import { StatusBadge } from "@/components/ui/status-badge";
import { formatSalesOrderStatusLabel } from "@/features/sales-order/model/format-sales-order-status";

export function SalesOrderStatusBadge({
  status,
  compact = false,
}: {
  status: string;
  compact?: boolean;
}) {
  return (
    <StatusBadge
      status={formatSalesOrderStatusLabel(status)}
      compact={compact}
    />
  );
}
