import { beforeEach, describe, expect, it, vi } from "vitest";

import { getKanbanLostCancelReason } from "@/features/workflow/api/get-kanban-lost-cancel-reason";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock("@/lib/api/client", () => ({
  createAppApiClient: () => ({ get }),
}));

describe("getKanbanLostCancelReason", () => {
  beforeEach(() => {
    get.mockReset();
  });

  it("reads the enquiry cancel reason", async () => {
    get.mockResolvedValue({ data: { reason: "Price" } });

    await expect(
      getKanbanLostCancelReason({ kind: "enquiry", documentId: "enq-1" })
    ).resolves.toBe("Price");
    expect(get).toHaveBeenCalledWith("/api/v1/enquiry-orders/enq-1");
  });

  it("reads the quotation cancel reason", async () => {
    get.mockResolvedValue({ data: { reason: "Delivery Time" } });

    await expect(
      getKanbanLostCancelReason({ kind: "quotation", documentId: "qtn-1" })
    ).resolves.toBe("Delivery Time");
    expect(get).toHaveBeenCalledWith("/api/v1/quotations/qtn-1");
  });

  it("reads the sales order cancel reason", async () => {
    get.mockResolvedValue({
      data: { cancel_reason: "Product Unavailability" },
    });

    await expect(
      getKanbanLostCancelReason({ kind: "sales-order", documentId: "so-1" })
    ).resolves.toBe("Product Unavailability");
    expect(get).toHaveBeenCalledWith("/api/v1/sales-orders/so-1");
  });
});
