import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  recordSalesExpense,
  recordSalesPayment,
  recordSalesReturn,
} from "./record-sales-order-action";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ createAppApiClient: () => ({ post }) }));

describe("sales order recording APIs", () => {
  beforeEach(() => post.mockReset());
  it("records a payment against the reference and sales order using exact money strings", async () => {
    post.mockResolvedValue({ data: {} });
    await recordSalesPayment("ref", {
      tx_type: "payment",
      amount: "1250.50",
      sales_order_id: "so",
      mode: "UPI",
    });
    expect(post).toHaveBeenCalledWith("/api/v1/references/ref/transactions", {
      tx_type: "payment",
      amount: "1250.50",
      sales_order_id: "so",
      mode: "UPI",
    });
  });
  it("records an expense against the reference", async () => {
    post.mockResolvedValue({ data: {} });
    await recordSalesExpense("ref", {
      category: "Transport",
      amount: "45.00",
      sales_order_id: "so",
      stage: "so-26-27-001",
    });
    expect(post).toHaveBeenCalledWith("/api/v1/references/ref/expenses", {
      category: "Transport",
      amount: "45.00",
      sales_order_id: "so",
      stage: "so-26-27-001",
    });
  });
  it("passes the return facility and quantity to the backend and reads the approval status", async () => {
    post.mockResolvedValue({ data: { status: "pending_approval" } });
    const body = {
      kind: "sales_return" as const,
      return_date: "2026-12-22",
      lines: [{ item_id: "item", facility_id: "facility", qty: "2.50" }],
    };
    expect(await recordSalesReturn("so", body)).toMatchObject({
      success: true,
      data: { status: "pending_approval" },
    });
    expect(post).toHaveBeenCalledWith("/api/v1/sales-orders/so/returns", body);
  });
});
