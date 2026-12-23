import type {
  KanbanCard,
  KanbanCounts,
  KanbanStage,
} from "@/features/workflow/model/kanban.types";
import {
  crmEnquiryDetailRoute,
  sellingFinalOrderDetailRoute,
  sellingQuotationDetailRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";

export const KANBAN_BUCKETS: { id: KanbanStage; title: string }[] = [
  { id: "enquiry", title: "Enquiry" },
  { id: "sales-quotation", title: "Sales Quotation" },
  { id: "sales-order", title: "Sales Order" },
  { id: "final-order", title: "Final Order" },
  { id: "lost", title: "Lost" },
];

export function kanbanCountForStage(
  counts: KanbanCounts,
  stage: KanbanStage
): number {
  if (stage === "enquiry") return counts.enquiry;
  if (stage === "sales-quotation") return counts.salesQuotation;
  if (stage === "sales-order") return counts.salesOrder;
  if (stage === "final-order") return counts.finalOrder;
  return counts.lost;
}

export function kanbanCardHref(
  card: Pick<KanbanCard, "stage" | "documentId" | "documentNumber">
): string {
  if (card.stage === "sales-quotation") {
    return sellingQuotationDetailRoute(card.documentId);
  }
  if (card.stage === "sales-order") {
    return sellingSalesOrderDetailRoute(card.documentId);
  }
  if (card.stage === "final-order") {
    return sellingFinalOrderDetailRoute(card.documentId);
  }
  if (card.stage === "lost") {
    const number = card.documentNumber.trim().toLowerCase();
    if (number.startsWith("so-")) {
      return sellingSalesOrderDetailRoute(card.documentId);
    }
    if (number.startsWith("qtn-")) {
      return sellingQuotationDetailRoute(card.documentId);
    }
    if (number.startsWith("fo-")) {
      return sellingFinalOrderDetailRoute(card.documentId);
    }
  }
  return crmEnquiryDetailRoute(card.documentId);
}

export function formatKanbanCreditStatus(
  isCredited: boolean
): "Credit" | "Advance" {
  return isCredited ? "Credit" : "Advance";
}

export function kanbanCreditStatusTone(isCredited: boolean): "danger" | "info" {
  return isCredited ? "danger" : "info";
}

export function kanbanShowsCreditBadge(stage: KanbanCard["stage"]): boolean {
  return stage === "sales-order" || stage === "final-order";
}

export type KanbanLostCancelKind = "enquiry" | "quotation" | "sales-order";

export type KanbanLostCancelSource = {
  kind: KanbanLostCancelKind;
  documentId: string;
};

export function kanbanLostCancelSource(
  card: Pick<KanbanCard, "stage" | "documentId" | "documentNumber">
): KanbanLostCancelSource | null {
  if (card.stage !== "lost") return null;
  const number = card.documentNumber.trim().toLowerCase();
  if (number.startsWith("so-")) {
    return { kind: "sales-order", documentId: card.documentId };
  }
  if (number.startsWith("qtn-")) {
    return { kind: "quotation", documentId: card.documentId };
  }
  if (number.startsWith("fo-")) return null;
  return { kind: "enquiry", documentId: card.documentId };
}

export function kanbanShowsPaymentBadge(
  card: Pick<KanbanCard, "stage" | "documentNumber">
): boolean {
  if (card.stage === "sales-order" || card.stage === "final-order") {
    return true;
  }
  if (card.stage !== "lost") return false;
  const number = card.documentNumber.trim().toLowerCase();
  return number.startsWith("so-") || number.startsWith("fo-");
}

export function formatKanbanPaymentStatus(
  status: KanbanCard["paymentStatus"]
): "Paid" | "Partial" | "Unpaid" | null {
  if (status === "paid") return "Paid";
  if (status === "partial") return "Partial";
  if (status === "unpaid") return "Unpaid";
  return null;
}

export function formatKanbanFinalOrderStatus(
  status: string
): "Billed" | "Invoiced" | null {
  const token = status.trim().toLowerCase();
  if (token === "draft") return "Billed";
  if (token === "submitted") return "Invoiced";
  return null;
}

export function isKanbanFinalOrderBilled(status: string): boolean {
  return status.trim().toLowerCase() === "draft";
}

export function formatKanbanDocumentNumber(value: string): string {
  const trimmed = value.trim();
  return trimmed === "" ? "—" : trimmed.toUpperCase();
}

const KANBAN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatKanbanDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return value;
  const month = KANBAN_MONTHS[Number(match[2]) - 1];
  if (!month) return value;
  return `${Number(match[3])} ${month} ${match[1].slice(2)}`;
}

export function kanbanInitials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
