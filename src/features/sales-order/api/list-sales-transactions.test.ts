import { describe, expect, it } from "vitest";

import {
  pendingCreditNoteLabel,
  pendingCreditNotesForOrder,
} from "@/features/sales-order/api/list-sales-transactions";

describe("pending credit notes", () => {
  it("keeps pending credit notes for this sales order and labels them by document number", () => {
    const notes = pendingCreditNotesForOrder(
      [
        {
          id: "cn-1",
          tx_number: "cn-26-27-001",
          sales_order_id: "so-1",
          tx_type: "credit_note",
          status: "pending",
          amount: null,
          tx_date: "2026-12-22",
          reference_note: "SR-26-27-004",
          remarks: null,
          particulars: "Credit Note",
          stock_return_id: "sr-1",
        },
        {
          id: "cn-2",
          tx_number: "cn-26-27-002",
          sales_order_id: "so-2",
          tx_type: "credit_note",
          status: "pending",
          amount: null,
          tx_date: "2026-12-22",
          reference_note: null,
          remarks: null,
          particulars: "Credit Note",
          stock_return_id: "sr-2",
        },
        {
          id: "cn-3",
          tx_number: "cn-26-27-003",
          sales_order_id: "so-1",
          tx_type: "credit_note",
          status: "pending",
          amount: null,
          tx_date: "2026-12-22",
          reference_note: null,
          remarks: null,
          particulars: "Credit Note",
          stock_return_id: null,
        },
        {
          id: "pay-1",
          tx_number: "pay-26-27-001",
          sales_order_id: "so-1",
          tx_type: "payment",
          status: "finalized",
          amount: "100.00",
          tx_date: "2026-12-22",
          reference_note: null,
          remarks: null,
          particulars: "Payment",
        },
      ],
      "so-1"
    );

    expect(notes).toHaveLength(1);
    expect(pendingCreditNoteLabel(notes[0]!)).toBe(
      "SR-26-27-004 · CN-26-27-001"
    );
  });
});
