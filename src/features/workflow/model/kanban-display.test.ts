import { describe, expect, it } from "vitest";

import {
  formatKanbanCreditStatus,
  kanbanCreditStatusTone,
  kanbanShowsCreditBadge,
  kanbanShowsPaymentBadge,
  kanbanLostCancelSource,
  formatKanbanDate,
  formatKanbanFinalOrderStatus,
  kanbanCardHref,
  kanbanCountForStage,
} from "@/features/workflow/model/kanban-display";

describe("kanbanCardHref", () => {
  it("opens the current-stage document", () => {
    expect(
      kanbanCardHref({
        stage: "sales-order",
        documentId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        documentNumber: "so-26-27-001",
      })
    ).toBe("/selling-sales-orders/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(
      kanbanCardHref({
        stage: "lost",
        documentId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        documentNumber: "enq-26-27-001",
      })
    ).toBe("/crm-enquiries/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
  });

  it("opens a cancelled sales order or quotation from Lost", () => {
    expect(
      kanbanCardHref({
        stage: "lost",
        documentId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        documentNumber: "so-26-27-902",
      })
    ).toBe("/selling-sales-orders/cccccccc-cccc-4ccc-8ccc-cccccccccccc");
    expect(
      kanbanCardHref({
        stage: "lost",
        documentId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        documentNumber: "qtn-26-27-014",
      })
    ).toBe("/selling-quotations/dddddddd-dddd-4ddd-8ddd-dddddddddddd");
  });
});

describe("formatKanbanCreditStatus", () => {
  it("maps is_credited to Credit or Advance", () => {
    expect(formatKanbanCreditStatus(true)).toBe("Credit");
    expect(formatKanbanCreditStatus(false)).toBe("Advance");
  });

  it("paints Credit like Unpaid and Advance blue", () => {
    expect(kanbanCreditStatusTone(true)).toBe("danger");
    expect(kanbanCreditStatusTone(false)).toBe("info");
  });

  it("shows Credit or Advance from the sales order stage onward", () => {
    expect(kanbanShowsCreditBadge("enquiry")).toBe(false);
    expect(kanbanShowsCreditBadge("sales-quotation")).toBe(false);
    expect(kanbanShowsCreditBadge("lost")).toBe(false);
    expect(kanbanShowsCreditBadge("sales-order")).toBe(true);
    expect(kanbanShowsCreditBadge("final-order")).toBe(true);
  });
});

describe("kanbanShowsPaymentBadge", () => {
  it("shows Paid, Partial, or Unpaid from the sales order stage onward", () => {
    expect(
      kanbanShowsPaymentBadge({ stage: "enquiry", documentNumber: "enq-1" })
    ).toBe(false);
    expect(
      kanbanShowsPaymentBadge({
        stage: "sales-quotation",
        documentNumber: "qtn-1",
      })
    ).toBe(false);
    expect(
      kanbanShowsPaymentBadge({
        stage: "lost",
        documentNumber: "enq-26-27-001",
      })
    ).toBe(false);
    expect(
      kanbanShowsPaymentBadge({
        stage: "lost",
        documentNumber: "qtn-26-27-014",
      })
    ).toBe(false);
    expect(
      kanbanShowsPaymentBadge({
        stage: "sales-order",
        documentNumber: "so-1",
      })
    ).toBe(true);
    expect(
      kanbanShowsPaymentBadge({
        stage: "final-order",
        documentNumber: "fo-1",
      })
    ).toBe(true);
    expect(
      kanbanShowsPaymentBadge({
        stage: "lost",
        documentNumber: "so-26-27-902",
      })
    ).toBe(true);
  });
});

describe("kanbanLostCancelSource", () => {
  it("reads the cancelled document that belongs in Lost", () => {
    expect(
      kanbanLostCancelSource({
        stage: "lost",
        documentId: "enq-1",
        documentNumber: "enq-26-27-001",
      })
    ).toEqual({ kind: "enquiry", documentId: "enq-1" });
    expect(
      kanbanLostCancelSource({
        stage: "lost",
        documentId: "qtn-1",
        documentNumber: "qtn-26-27-014",
      })
    ).toEqual({ kind: "quotation", documentId: "qtn-1" });
    expect(
      kanbanLostCancelSource({
        stage: "lost",
        documentId: "so-1",
        documentNumber: "so-26-27-902",
      })
    ).toEqual({ kind: "sales-order", documentId: "so-1" });
    expect(
      kanbanLostCancelSource({
        stage: "enquiry",
        documentId: "enq-1",
        documentNumber: "enq-26-27-001",
      })
    ).toBeNull();
  });
});

describe("formatKanbanFinalOrderStatus", () => {
  it("uses the final order labels", () => {
    expect(formatKanbanFinalOrderStatus("draft")).toBe("Billed");
    expect(formatKanbanFinalOrderStatus("submitted")).toBe("Invoiced");
  });
});

describe("formatKanbanDate", () => {
  it("uses a short day month year", () => {
    expect(formatKanbanDate("2026-12-23")).toBe("23 Dec 26");
  });
});

describe("kanbanCountForStage", () => {
  it("reads the API count for each column", () => {
    expect(
      kanbanCountForStage(
        {
          enquiry: 1,
          salesQuotation: 2,
          salesOrder: 3,
          finalOrder: 4,
          lost: 5,
        },
        "sales-quotation"
      )
    ).toBe(2);
  });
});
