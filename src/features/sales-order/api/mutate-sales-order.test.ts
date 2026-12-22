import { describe, expect, it, vi } from "vitest";

import { createSalesOrder } from "@/features/sales-order/api/mutate-sales-order";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ createAppApiClient: () => ({ post }) }));

describe("createSalesOrder", () => {
  it("submits a customer reference and lines using the server-owned order date", async () => {
    post.mockResolvedValue({
      data: {
        id: "so-1",
        sales_order_number: "so-001",
        reference_id: "reference-1",
        status: "draft",
        order_date: "2026-12-22",
        lines: [],
      },
    });
    const result = await createSalesOrder({
      customerId: "customer-1",
      leadId: null,
      mobileNumber: "9876543210",
      referredBy: "",
      salesExecutiveId: "user-1",
      backupExecutiveIds: [],
      isPosSale: false,
      lines: [{ itemId: "item-1", orderedQty: "2", unitPrice: "100.00" }],
    });
    expect(post).toHaveBeenCalledWith("/api/v1/sales-orders", {
      reference: {
        customer_id: "customer-1",
        lead_id: null,
        mobile_number: "9876543210",
        referred_by: null,
        sales_executive: "user-1",
        backup_executive: null,
        is_pos_sale: false,
      },
      lines: [{ item_id: "item-1", ordered_qty: "2", unit_price: "100.00" }],
    });
    expect(result.orderDate).toBe("2026-12-22");
  });
});
