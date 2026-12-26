import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

export function pendingSalesOrderEditAccess(
  detail: SalesOrderDetail
): SalesOrderDetail["approvals"][number] | undefined {
  return detail.approvals.find(
    (row) => row.kind === "edit_access" && row.status === "pending"
  );
}

export function canRequestSalesOrderEditAccess(
  detail: SalesOrderDetail,
  bypassApproval = false
): boolean {
  if (bypassApproval || detail.status !== "confirmed") return false;
  if (detail.isApproveOnce || detail.isAlwaysApprove) return false;
  return pendingSalesOrderEditAccess(detail) === undefined;
}

/** Drafts stay editable. Confirmed orders unlock only while a grant is active. */
export function canEditSalesOrderLines(
  detail: SalesOrderDetail,
  bypassApproval = false
): boolean {
  if (detail.status === "draft") return true;
  if (detail.status !== "confirmed") return false;
  return bypassApproval || detail.isApproveOnce || detail.isAlwaysApprove;
}

export type SalesOrderEditAccessBadge = {
  status: string;
  tone: "info" | "warning";
};

/** One header badge: pending request, or the grant type after approval. */
export function salesOrderEditAccessBadge(
  detail: SalesOrderDetail
): SalesOrderEditAccessBadge | null {
  if (detail.status !== "confirmed") return null;
  if (detail.isAlwaysApprove) {
    return { status: "Approved always", tone: "info" };
  }
  if (detail.isApproveOnce) {
    return { status: "Approved once", tone: "info" };
  }
  if (pendingSalesOrderEditAccess(detail)) {
    return { status: "Edit requested", tone: "warning" };
  }
  return null;
}
